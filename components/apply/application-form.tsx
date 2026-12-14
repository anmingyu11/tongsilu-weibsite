"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { IconArrow } from "@/components/icons";
import { submitApplication, type ApplicationCreated } from "@/lib/api";
import {
  APPLICATION_LIMITS,
  APPLY_FIELD_ORDER,
  PRIVACY_ANCHOR_ID,
  buildApplicationPayload,
  createApplicationValues,
  getApplyCopy,
  validateApplication,
  validateField,
  type ApplicationFormValues,
  type ApplyField,
  type FieldErrors,
} from "@/lib/apply-options";
import { BUSINESS_TYPES, CATALOG, type Intent, type SiteKey } from "@/lib/catalog";
import { IconAlert, IconCheck, IconChevronDown, IconLock } from "./apply-icons";
import styles from "./apply.module.css";

type TextField =
  | "company"
  | "contactName"
  | "email"
  | "phone"
  | "location"
  | "businessType"
  | "volume"
  | "message";

type Status = "idle" | "submitting" | "success";

/** Server field names → our form fields (`categories.0` maps to `categories`). */
const SERVER_FIELDS: Record<string, ApplyField> = {
  company: "company",
  contactName: "contactName",
  email: "email",
  phone: "phone",
  location: "location",
  businessType: "businessType",
  categories: "categories",
  volume: "volume",
  message: "message",
  consent: "consent",
};

/** Friendly Chinese copy for the backend's field messages (CN form only). */
const CN_SERVER_MESSAGES: Record<string, string> = {
  "Invalid email": "邮箱格式不正确，请检查后重试",
  "Company must be 2-120 characters": "公司名称需为 2–120 个字符",
  "Contact name must be 2-80 characters": "联系人姓名需为 2–80 个字符",
  "Phone must be 5-40 characters and may only contain digits, spaces, + - ( ) .":
    "电话需为 5–40 个字符，仅可包含数字、空格、+ - ( ) .",
  "Location must be 2-120 characters": "所在地区需为 2–120 个字符",
  "Business type must be one of: distributor, agent, wholesaler, retailer, manufacturer, gift_group, ecommerce, other":
    "合作类型无效，请重新选择",
  "Categories must contain 1-8 category slugs": "请选择 1–8 个意向品类",
  "Volume must be at most 120 characters": "规模不能超过 120 个字符",
  "Message must be 10-2000 characters": "需求说明需为 10–2000 个字",
  "Consent must be true": "请阅读并勾选同意条款",
  "Honeypot field must be empty": "提交校验失败，请刷新页面后重试",
  "Locale must be one of: zh, en": "提交信息有误，请刷新页面后重试",
  "Site must be one of: cn, en": "提交信息有误，请刷新页面后重试",
  "Intent must be one of: partner, quote, sample": "提交信息有误，请刷新页面后重试",
  "Source path must be at most 200 characters": "提交信息有误，请刷新页面后重试",
  "Each category must be a non-empty string": "意向品类无效，请重新选择",
};

function localizeServerMessage(site: SiteKey, message: string): string {
  if (site !== "cn") return message;
  return CN_SERVER_MESSAGES[message] ?? message;
}

function mapServerField(field: string): ApplyField | null {
  if (!field) return null;
  // Accept "categories", "categories.0", "categories[0]" and similar paths.
  const root = field.split(/[.[\]]/)[0];
  return SERVER_FIELDS[root] ?? null;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p className={styles.error} id={id}>
      <IconAlert className={styles.errorIcon} aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export type ApplicationFormProps = {
  site: SiteKey;
  intent: Intent;
  initialCategories?: string[];
  initialMessage?: string;
};

/**
 * Partner / quote / sample application form.
 * Field rules mirror `docs/api-contract.md`; both client and server field
 * errors are rendered next to the corresponding control.
 */
export default function ApplicationForm({
  site,
  intent,
  initialCategories,
  initialMessage = "",
}: ApplicationFormProps) {
  const copy = useMemo(() => getApplyCopy(site, intent), [site, intent]);
  const form = copy.form;
  const baseId = useId();
  const fieldId = (field: ApplyField | "website") => `${baseId}-${field}`;
  const errorId = (field: ApplyField) => `${baseId}-${field}-error`;
  const hintId = (field: ApplyField) => `${baseId}-${field}-hint`;
  const formTitleId = `${baseId}-form-title`;
  const successTitleId = `${baseId}-success-title`;

  const [values, setValues] = useState<ApplicationFormValues>(() =>
    createApplicationValues(site, initialCategories, initialMessage),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [banner, setBanner] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<ApplicationCreated | null>(null);
  const [submittedIntent, setSubmittedIntent] = useState<Intent>(intent);

  const fieldRefs = useRef<Partial<Record<ApplyField, HTMLElement | null>>>({});
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);
  const resetFocusRef = useRef(false);
  const lastIntentRef = useRef(intent);

  const successCopy = getApplyCopy(site, submittedIntent);

  const fieldRef = (field: ApplyField) => (node: HTMLElement | null) => {
    fieldRefs.current[field] = node;
  };

  const describedBy = (field: ApplyField, withHint = false): string | undefined => {
    const ids: string[] = [];
    if (withHint) ids.push(hintId(field));
    if (errors[field]) ids.push(errorId(field));
    return ids.length ? ids.join(" ") : undefined;
  };

  const focusFirstError = useCallback((nextErrors: FieldErrors) => {
    for (const field of APPLY_FIELD_ORDER) {
      if (nextErrors[field]) {
        const node = fieldRefs.current[field];
        if (node) {
          node.focus({ preventScroll: true });
          node.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
          return;
        }
      }
    }
  }, []);

  const setFieldError = (field: ApplyField, message: string | undefined) => {
    setErrors((previous) => {
      const next = { ...previous };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const validateAndSet = (field: ApplyField) => {
    setFieldError(field, validateField(field, values, site));
  };

  const handleBlur = (field: ApplyField) => () => validateAndSet(field);

  const handleTextChange =
    (field: TextField) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const next = { ...values, [field]: event.target.value } as ApplicationFormValues;
      setValues(next);
      if (banner) setBanner(null);
      if (errors[field]) {
        setFieldError(field, validateField(field, next, site));
      }
    };

  const handleConsent = (event: ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, consent: event.target.checked };
    setValues(next);
    if (banner) setBanner(null);
    if (errors.consent) {
      setFieldError("consent", validateField("consent", next, site));
    }
  };

  const toggleCategory = (slug: string) => {
    const selected = values.categories.includes(slug);
    const categories = selected
      ? values.categories.filter((item) => item !== slug)
      : [...values.categories, slug];
    const next = { ...values, categories };
    setValues(next);
    if (banner) setBanner(null);
    if (errors.categories) {
      setFieldError("categories", validateField("categories", next, site));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    const nextErrors = validateApplication(values, site);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setBanner(null);
      requestAnimationFrame(() => focusFirstError(nextErrors));
      return;
    }

    setErrors({});
    setBanner(null);
    setStatus("submitting");

    const result = await submitApplication(buildApplicationPayload(values, site, intent));

    if (result.ok) {
      setSubmitted(result.application);
      setSubmittedIntent(intent);
      setStatus("success");
      return;
    }

    setStatus("idle");

    if (result.kind === "validation") {
      const mapped: FieldErrors = {};
      const unknown: string[] = [];
      for (const item of result.errors) {
        const field = mapServerField(item.field);
        const message = localizeServerMessage(site, item.message.trim());
        if (field) {
          if (!mapped[field]) mapped[field] = message || form.banners.validation;
        } else if (message) {
          unknown.push(message);
        }
      }
      const mappedCount = Object.keys(mapped).length;
      const separator = site === "en" ? "; " : "；";
      let text: string;
      if (unknown.length > 0) {
        text = `${form.banners.unknownPrefix}${unknown.join(separator)}`;
        if (mappedCount > 0) text = `${form.banners.validation} ${text}`;
      } else if (mappedCount > 0) {
        text = form.banners.validation;
      } else {
        text = `${form.banners.unknownPrefix}${
          localizeServerMessage(site, result.message?.trim() ?? "") ||
            form.banners.validation
        }`;
      }
      setErrors(mapped);
      setBanner(text);
      requestAnimationFrame(() => {
        if (mappedCount > 0) focusFirstError(mapped);
        else bannerRef.current?.focus();
      });
      return;
    }

    const fallback: Record<Exclude<typeof result.kind, "validation">, string> = {
      rate: form.banners.rate,
      network: form.banners.network,
      timeout: form.banners.timeout,
      server: form.banners.server,
      unexpected: form.banners.unexpected,
    };
    setBanner(fallback[result.kind]);
    requestAnimationFrame(() => bannerRef.current?.focus());
  };

  const handleAgain = () => {
    resetFocusRef.current = true;
    setValues(createApplicationValues(site, initialCategories, initialMessage));
    setErrors({});
    setBanner(null);
    setSubmitted(null);
    setStatus("idle");
  };

  /* Switching intent (EN tabs) keeps typed values, but a completed success
     screen turns into a fresh form for the newly selected intent. */
  useEffect(() => {
    if (lastIntentRef.current === intent) return;
    lastIntentRef.current = intent;
    setBanner(null);
    setErrors({});
    if (status === "success") {
      setStatus("idle");
      setSubmitted(null);
      setValues(createApplicationValues(site, initialCategories, initialMessage));
    }
  }, [intent, status, site, initialCategories, initialMessage]);

  /* Move focus + viewport to the success panel once it is rendered. */
  useEffect(() => {
    if (status !== "success") return;
    const node = successRef.current;
    if (!node) return;
    node.focus({ preventScroll: true });
    node.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
  }, [status]);

  /* After "submit another", put the caret back in the first field. */
  useEffect(() => {
    if (status !== "idle" || !resetFocusRef.current) return;
    resetFocusRef.current = false;
    const node = fieldRefs.current.company;
    if (node) {
      node.focus();
      node.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
    }
  }, [status]);

  const submitting = status === "submitting";
  const optionalSuffix = site === "en" ? `(${form.optional})` : `（${form.optional}）`;

  if (status === "success") {
    return (
      <section
        className={styles.card}
        data-site={site}
        data-intent={intent}
        aria-labelledby={successTitleId}
      >
        <div
          className={styles.success}
          ref={successRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          aria-labelledby={successTitleId}
        >
          <div className={styles.successHalo} aria-hidden="true" />
          <span className={styles.successMark} aria-hidden="true">
            <IconCheck />
          </span>
          <p className={styles.successEyebrow}>{successCopy.success.eyebrow}</p>
          <h2 className={styles.successTitle} id={successTitleId}>
            {successCopy.successTitle}
          </h2>
          <p className={styles.successMessage}>{successCopy.successMessage}</p>

          <div className={styles.successRef}>
            <span className={styles.successRefLabel}>
              {successCopy.success.referenceLabel}
            </span>
            <strong className={styles.successRefValue}>
              {submitted?.reference || "—"}
            </strong>
            <span className={styles.successRefHint}>
              {successCopy.success.referenceHint}
            </span>
          </div>

          <div className={styles.successNext}>
            <h3 className={styles.successNextTitle}>
              {successCopy.success.nextTitle}
            </h3>
            <ol className={styles.successSteps}>
              {successCopy.success.nextSteps.map((step, index) => (
                <li key={step} className={styles.successStep}>
                  <span className={styles.successStepNo} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.successActions}>
            <button
              type="button"
              className={`btn btn--gold ${styles.successPrimary}`}
              onClick={handleAgain}
            >
              {successCopy.success.againLabel}
              <span className="btn__arrow-badge" aria-hidden="true">
                <IconArrow />
              </span>
            </button>
            <a className={`btn ${styles.ghostBtn}`} href={successCopy.success.homeHref}>
              {successCopy.success.homeLabel}
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={styles.card}
      data-site={site}
      data-intent={intent}
      aria-labelledby={formTitleId}
    >
      <header className={styles.cardHead}>
        <div className={styles.cardHeadText}>
          <p className={styles.cardEyebrow}>{copy.formEyebrow}</p>
          <h2 className={styles.cardTitle} id={formTitleId}>
            {copy.formTitle}
          </h2>
          <p className={styles.cardDesc}>{copy.formDesc}</p>
        </div>
        <span className={styles.cardBadge}>
          <span className={styles.cardBadgeDiamond} aria-hidden="true" />
          {copy.badge}
        </span>
      </header>

      <form
        className={styles.form}
        data-site={site}
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby={formTitleId}
        aria-busy={submitting || undefined}
      >
        <p className={styles.formMeta}>
          <span className={styles.requiredNote}>{form.requiredNote}</span>
        </p>

        {banner ? (
          <div
            className={styles.banner}
            role="alert"
            ref={bannerRef}
            tabIndex={-1}
          >
            <IconAlert className={styles.bannerIcon} aria-hidden="true" />
            <span>{banner}</span>
          </div>
        ) : null}

        <div className={styles.grid}>
          <div
            className={`${styles.field} ${
              errors.company ? styles.fieldInvalid : ""
            }`}
          >
            <label className={styles.label} htmlFor={fieldId("company")}>
              {form.company.label}
              <span className={styles.req} aria-hidden="true">
                *
              </span>
            </label>
            <input
              ref={fieldRef("company")}
              id={fieldId("company")}
              name="company"
              type="text"
              className={styles.input}
              value={values.company}
              onChange={handleTextChange("company")}
              onBlur={handleBlur("company")}
              placeholder={form.company.placeholder}
              autoComplete="organization"
              maxLength={APPLICATION_LIMITS.companyMax}
              required
              aria-required="true"
              aria-invalid={errors.company ? true : undefined}
              aria-describedby={describedBy("company")}
            />
            {errors.company ? (
              <FieldError id={errorId("company")} message={errors.company} />
            ) : null}
          </div>

          <div
            className={`${styles.field} ${
              errors.contactName ? styles.fieldInvalid : ""
            }`}
          >
            <label className={styles.label} htmlFor={fieldId("contactName")}>
              {form.contactName.label}
              <span className={styles.req} aria-hidden="true">
                *
              </span>
            </label>
            <input
              ref={fieldRef("contactName")}
              id={fieldId("contactName")}
              name="contactName"
              type="text"
              className={styles.input}
              value={values.contactName}
              onChange={handleTextChange("contactName")}
              onBlur={handleBlur("contactName")}
              placeholder={form.contactName.placeholder}
              autoComplete="name"
              maxLength={APPLICATION_LIMITS.contactNameMax}
              required
              aria-required="true"
              aria-invalid={errors.contactName ? true : undefined}
              aria-describedby={describedBy("contactName")}
            />
            {errors.contactName ? (
              <FieldError id={errorId("contactName")} message={errors.contactName} />
            ) : null}
          </div>

          <div
            className={`${styles.field} ${
              errors.email ? styles.fieldInvalid : ""
            }`}
          >
            <label className={styles.label} htmlFor={fieldId("email")}>
              {form.email.label}
              <span className={styles.req} aria-hidden="true">
                *
              </span>
            </label>
            <input
              ref={fieldRef("email")}
              id={fieldId("email")}
              name="email"
              type="email"
              inputMode="email"
              className={styles.input}
              value={values.email}
              onChange={handleTextChange("email")}
              onBlur={handleBlur("email")}
              placeholder={form.email.placeholder}
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={APPLICATION_LIMITS.emailMax}
              required
              aria-required="true"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describedBy("email")}
            />
            {errors.email ? (
              <FieldError id={errorId("email")} message={errors.email} />
            ) : null}
          </div>

          <div
            className={`${styles.field} ${
              errors.phone ? styles.fieldInvalid : ""
            }`}
          >
            <label className={styles.label} htmlFor={fieldId("phone")}>
              {form.phone.label}
              <span className={styles.req} aria-hidden="true">
                *
              </span>
            </label>
            <input
              ref={fieldRef("phone")}
              id={fieldId("phone")}
              name="phone"
              type="tel"
              inputMode="tel"
              className={styles.input}
              value={values.phone}
              onChange={handleTextChange("phone")}
              onBlur={handleBlur("phone")}
              placeholder={form.phone.placeholder}
              autoComplete="tel"
              maxLength={APPLICATION_LIMITS.phoneMax}
              required
              aria-required="true"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={describedBy("phone")}
            />
            {errors.phone ? (
              <FieldError id={errorId("phone")} message={errors.phone} />
            ) : null}
          </div>

          <div
            className={`${styles.field} ${
              errors.location ? styles.fieldInvalid : ""
            }`}
          >
            <label className={styles.label} htmlFor={fieldId("location")}>
              {form.location.label}
              <span className={styles.req} aria-hidden="true">
                *
              </span>
            </label>
            <input
              ref={fieldRef("location")}
              id={fieldId("location")}
              name="location"
              type="text"
              className={styles.input}
              value={values.location}
              onChange={handleTextChange("location")}
              onBlur={handleBlur("location")}
              placeholder={form.location.placeholder}
              autoComplete={site === "cn" ? "address-level2" : "country-name"}
              maxLength={APPLICATION_LIMITS.locationMax}
              required
              aria-required="true"
              aria-invalid={errors.location ? true : undefined}
              aria-describedby={describedBy("location")}
            />
            {errors.location ? (
              <FieldError id={errorId("location")} message={errors.location} />
            ) : null}
          </div>

          <div
            className={`${styles.field} ${
              errors.businessType ? styles.fieldInvalid : ""
            }`}
          >
            <label className={styles.label} htmlFor={fieldId("businessType")}>
              {form.businessType.label}
              <span className={styles.req} aria-hidden="true">
                *
              </span>
            </label>
            <div className={styles.selectWrap}>
              <select
                ref={fieldRef("businessType")}
                id={fieldId("businessType")}
                name="businessType"
                className={`${styles.select} ${
                  values.businessType ? "" : styles.selectEmpty
                }`}
                value={values.businessType}
                onChange={handleTextChange("businessType")}
                onBlur={handleBlur("businessType")}
                required
                aria-required="true"
                aria-invalid={errors.businessType ? true : undefined}
                aria-describedby={describedBy("businessType")}
              >
                <option value="" disabled>
                  {form.businessType.placeholder}
                </option>
                {BUSINESS_TYPES[site].map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <IconChevronDown
                className={styles.selectChevron}
                aria-hidden="true"
              />
            </div>
            {errors.businessType ? (
              <FieldError
                id={errorId("businessType")}
                message={errors.businessType}
              />
            ) : null}
          </div>

          <div
            className={`${styles.field} ${styles.span2} ${
              errors.volume ? styles.fieldInvalid : ""
            }`}
          >
            <label className={styles.label} htmlFor={fieldId("volume")}>
              {form.volume.label}
              <span className={styles.opt}>{optionalSuffix}</span>
            </label>
            <input
              ref={fieldRef("volume")}
              id={fieldId("volume")}
              name="volume"
              type="text"
              className={styles.input}
              value={values.volume}
              onChange={handleTextChange("volume")}
              onBlur={handleBlur("volume")}
              placeholder={form.volume.placeholder}
              autoComplete="off"
              maxLength={APPLICATION_LIMITS.volumeMax}
              aria-invalid={errors.volume ? true : undefined}
              aria-describedby={describedBy("volume")}
            />
            {errors.volume ? (
              <FieldError id={errorId("volume")} message={errors.volume} />
            ) : null}
          </div>

          <fieldset
            className={`${styles.fieldset} ${styles.span2} ${
              errors.categories ? styles.fieldInvalid : ""
            }`}
            aria-describedby={describedBy("categories", true)}
            aria-invalid={errors.categories ? true : undefined}
            onBlur={(event) => {
              if (
                event.currentTarget.contains(event.relatedTarget as Node | null)
              ) {
                return;
              }
              validateAndSet("categories");
            }}
          >
            <legend className={styles.legend}>
              <span className={styles.legendInner}>
                <span className={styles.label}>
                  {form.categories.label}
                  <span className={styles.req} aria-hidden="true">
                    *
                  </span>
                </span>
                <span className={styles.hint} id={hintId("categories")}>
                  {form.categories.hint}
                </span>
              </span>
            </legend>
            <div className={styles.chips}>
              {CATALOG[site].map((category, index) => {
                const selected = values.categories.includes(category.slug);
                return (
                  <label
                    key={category.slug}
                    className={`${styles.chip} ${selected ? styles.chipOn : ""}`}
                  >
                    <input
                      ref={index === 0 ? fieldRef("categories") : undefined}
                      className={styles.chipInput}
                      type="checkbox"
                      name="categories"
                      value={category.slug}
                      checked={selected}
                      onChange={() => toggleCategory(category.slug)}
                      aria-describedby={describedBy("categories", true)}
                      aria-invalid={errors.categories ? true : undefined}
                    />
                    <span className={styles.chipMark} aria-hidden="true">
                      {selected ? <IconCheck /> : null}
                    </span>
                    <span className={styles.chipText}>
                      <span className={styles.chipName}>{category.name}</span>
                      {category.blurb ? (
                        <span className={styles.chipBlurb}>{category.blurb}</span>
                      ) : null}
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.categories ? (
              <FieldError id={errorId("categories")} message={errors.categories} />
            ) : null}
          </fieldset>

          <div
            className={`${styles.field} ${styles.span2} ${
              errors.message ? styles.fieldInvalid : ""
            }`}
          >
            <div className={styles.labelRow}>
              <label className={styles.label} htmlFor={fieldId("message")}>
                {form.message.label}
                <span className={styles.req} aria-hidden="true">
                  *
                </span>
              </label>
              <span className={styles.hint} id={hintId("message")}>
                {form.message.hint}
              </span>
            </div>
            <textarea
              ref={fieldRef("message")}
              id={fieldId("message")}
              name="message"
              className={styles.textarea}
              value={values.message}
              onChange={handleTextChange("message")}
              onBlur={handleBlur("message")}
              placeholder={form.message.placeholder}
              rows={5}
              maxLength={APPLICATION_LIMITS.messageMax}
              required
              aria-required="true"
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={describedBy("message", true)}
            />
            <div className={styles.textareaFoot}>
              {errors.message ? (
                <FieldError id={errorId("message")} message={errors.message} />
              ) : (
                <span />
              )}
              <span
                className={`${styles.counter} ${
                  values.message.length > 1900 ? styles.counterWarn : ""
                }`}
                aria-hidden="true"
              >
                {values.message.length} / {APPLICATION_LIMITS.messageMax}
              </span>
            </div>
          </div>

          <div
            className={`${styles.field} ${styles.span2} ${
              styles.consentField
            } ${errors.consent ? styles.fieldInvalid : ""}`}
          >
            <label className={styles.consent} htmlFor={fieldId("consent")}>
              <input
                ref={fieldRef("consent")}
                id={fieldId("consent")}
                name="consent"
                type="checkbox"
                className={styles.consentInput}
                checked={values.consent}
                onChange={handleConsent}
                onBlur={handleBlur("consent")}
                required
                aria-required="true"
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={describedBy("consent")}
              />
              <span className={styles.consentText}>
                {form.consent.lead}
                <a href={`#${PRIVACY_ANCHOR_ID}`}>{form.consent.linkText}</a>
                {form.consent.tail}
              </span>
            </label>
            {errors.consent ? (
              <FieldError id={errorId("consent")} message={errors.consent} />
            ) : null}
          </div>
        </div>

        <div className={styles.actions}>
          <button
            type="submit"
            className={`btn btn--gold ${styles.submitBtn}`}
            disabled={submitting}
            aria-busy={submitting || undefined}
          >
            {submitting ? copy.submittingLabel : copy.submitLabel}
            <span className="btn__arrow-badge" aria-hidden="true">
              {submitting ? <span className={styles.spinner} /> : <IconArrow />}
            </span>
          </button>
          <p className={styles.submitNote}>
            <IconLock className={styles.submitNoteIcon} aria-hidden="true" />
            <span>{form.submitNote}</span>
          </p>
        </div>

        <p className={styles.srOnly} role="status" aria-live="polite">
          {submitting ? copy.submittingLabel : ""}
        </p>

        <div className={styles.hp} aria-hidden="true">
          <label htmlFor={fieldId("website")}>{form.honeypot}</label>
          <input
            id={fieldId("website")}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(event) =>
              setValues((previous) => ({
                ...previous,
                website: event.target.value,
              }))
            }
          />
        </div>
      </form>
    </section>
  );
}
