import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CalendarDays,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import PasswordField from "../components/PasswordField.jsx";
import { Avatar, Field, Notice, Spinner } from "../components/ui.jsx";
import { COMPANY_SIZES, LOCATIONS } from "../../../shared/constants.js";
import { checkPassword } from "../../../shared/passwordPolicy.js";
import { ApiError, api } from "../lib/api.js";
import { homeFor, useAuth } from "../lib/auth.jsx";
import { formatDate } from "../lib/format.js";
import { useToast } from "../lib/toast.jsx";

const PHONE_RE = /^[+0-9()\-\s]{5,30}$/;

function isValidPhone(phone) {
  if (!phone) return true;
  if (!PHONE_RE.test(phone)) return false;
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function isValidWebsite(raw) {
  if (!raw) return true;
  if (raw.length > 200 || /\s/.test(raw)) return false;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    return (
      ["http:", "https:"].includes(url.protocol) &&
      Boolean(url.hostname) &&
      (url.hostname.includes(".") || url.hostname === "localhost")
    );
  } catch {
    return false;
  }
}

function profileFromUser(user) {
  return {
    name: user.name || "",
    phone: user.phone || "",
    location: user.location || "",
    bio: user.bio || "",
    skills: user.skills || "",
    companyName: user.companyName || "",
    companyWebsite: user.companyWebsite || "",
    companySize: user.companySize || "",
    companyDescription: user.companyDescription || "",
  };
}

function collapseSpaces(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const role = user.role;

  const [profile, setProfile] = useState(() => profileFromUser(user));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwErrors, setPwErrors] = useState({});
  const [pwError, setPwError] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    document.title = "Profil sozlamalari — IshBor";
  }, []);

  useEffect(() => {
    setProfile(profileFromUser(user));
  }, [user.id]);

  function setField(key, value) {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    if (formError) setFormError("");
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const nextErrors = {};
    const cleanName = collapseSpaces(profile.name);
    if (cleanName.length < 2 || cleanName.length > 60) {
      nextErrors.name = "Ismingizni kiriting (2 tadan 60 tagacha belgi).";
    }
    const cleanPhone = collapseSpaces(profile.phone);
    if (!isValidPhone(cleanPhone)) {
      nextErrors.phone = "Telefon raqamini to'g'ri kiriting (masalan: +998 90 123 45 67).";
    }

    const payload = {
      name: cleanName,
      phone: cleanPhone,
      location: profile.location,
    };

    if (role === "seeker") {
      const bio = profile.bio.trim();
      const skills = collapseSpaces(profile.skills);
      if (bio.length > 1000) nextErrors.bio = "Bio 1000 ta belgidan oshmasligi kerak.";
      if (skills.length > 300) nextErrors.skills = "Ko'nikmalar ro'yxati 300 ta belgidan oshmasligi kerak.";
      payload.bio = bio;
      payload.skills = skills;
    } else {
      const companyName = collapseSpaces(profile.companyName);
      const companyWebsite = profile.companyWebsite.trim();
      const companyDescription = profile.companyDescription.trim();
      if (companyName.length < 2 || companyName.length > 80) {
        nextErrors.companyName = "Kompaniya nomini kiriting (2 tadan 80 tagacha belgi).";
      }
      if (!isValidWebsite(companyWebsite)) {
        nextErrors.companyWebsite = "Veb-sayt manzilini to'g'ri kiriting (masalan: example.uz).";
      }
      if (profile.companySize && !COMPANY_SIZES.includes(profile.companySize)) {
        nextErrors.companySize = "Xodimlar sonini ro'yxatdan tanlang.";
      }
      if (companyDescription.length > 1500) {
        nextErrors.companyDescription = "Kompaniya tavsifi 1500 ta belgidan oshmasligi kerak.";
      }
      payload.companyName = companyName;
      payload.companyWebsite = companyWebsite;
      payload.companySize = profile.companySize;
      payload.companyDescription = companyDescription;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setFormError("");
    setSaving(true);
    try {
      const result = await api("/profile", { method: "PATCH", body: payload });
      updateUser(result.user);
      setProfile(profileFromUser(result.user));
      toast.success(result.message || "Profil ma'lumotlaringiz saqlandi.");
    } catch (error) {
      if (error instanceof ApiError && error.fields && Object.keys(error.fields).length > 0) {
        setErrors(error.fields);
      } else {
        setFormError(error.message || "Profilni saqlab bo'lmadi. Qayta urinib ko'ring.");
      }
    } finally {
      setSaving(false);
    }
  }

  function clearPwError(key) {
    setPwErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    if (pwError) setPwError("");
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    if (pwBusy) return;

    const nextErrors = {};
    if (!currentPassword) {
      nextErrors.currentPassword = "Joriy parolingizni kiriting.";
    }
    const passwordCheck = checkPassword(newPassword, { email: user.email, name: user.name });
    if (!passwordCheck.valid) {
      nextErrors.newPassword = passwordCheck.errors[0] || "Yangi parol talablarga mos emas.";
    } else if (newPassword === currentPassword) {
      nextErrors.newPassword = "Yangi parol joriy paroldan farq qilishi kerak.";
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Yangi parolni takroran kiriting.";
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = "Kiritilgan parollar bir-biriga mos kelmadi.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setPwErrors(nextErrors);
      return;
    }

    setPwErrors({});
    setPwError("");
    setPwBusy(true);
    try {
      const result = await api("/auth/change-password", {
        method: "POST",
        body: { currentPassword, newPassword },
      });
      toast.success(result.message || "Parolingiz muvaffaqiyatli o'zgartirildi.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      if (error instanceof ApiError && error.fields && Object.keys(error.fields).length > 0) {
        setPwErrors(error.fields);
      } else {
        setPwError(error.message || "Parolni o'zgartirib bo'lmadi. Qayta urinib ko'ring.");
      }
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <div className="profile-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Navigatsiya">
          <Link to={homeFor(user)}>{role === "employer" ? "Ish beruvchi kabineti" : "Shaxsiy kabinet"}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Profil sozlamalari</span>
        </nav>

        <div className="page-head">
          <h1>Profil sozlamalari</h1>
          <p>Shaxsiy ma'lumotlaringizni yangilang va hisobingiz xavfsizligini ta'minlang.</p>
        </div>

        <div className="profile-layout">
          <aside className="profile-aside">
            <section className="card profile-card">
              <Avatar name={user.name} size={84} />
              <h2>{user.name}</h2>
              <span className={`badge ${role === "employer" ? "badge-amber" : "badge-blue"}`}>
                {role === "employer" ? "Ish beruvchi" : "Ish qidiruvchi"}
              </span>
              <ul className="profile-meta">
                <li>
                  <Mail size={16} aria-hidden="true" />
                  <span>{user.email}</span>
                </li>
                {user.phone && (
                  <li>
                    <Phone size={16} aria-hidden="true" />
                    <span>{user.phone}</span>
                  </li>
                )}
                {user.location && (
                  <li>
                    <MapPin size={16} aria-hidden="true" />
                    <span>{user.location}</span>
                  </li>
                )}
                {role === "employer" && user.companyName && (
                  <li>
                    <Building2 size={16} aria-hidden="true" />
                    <span>{user.companyName}</span>
                  </li>
                )}
                {user.createdAt && (
                  <li>
                    <CalendarDays size={16} aria-hidden="true" />
                    <span>{formatDate(user.createdAt)} dan beri a'zo</span>
                  </li>
                )}
              </ul>
              <p className="profile-tip">
                {role === "employer"
                  ? "Kompaniya nomi, tavsifi va veb-sayti e'lonlaringizda hamda nomzodlarga ko'rinadi."
                  : "To'liq profil ish beruvchilarga sizni yaxshiroq tanib olishga yordam beradi. Arizalaringizda ismingiz, emailingiz va telefoningiz ko'rinadi."}
              </p>
            </section>
          </aside>

          <div className="profile-main">
            <section className="card form-card">
              <div className="form-card-head">
                <span className="form-card-icon" aria-hidden="true">
                  <UserRound size={20} />
                </span>
                <div>
                  <h2>Shaxsiy ma'lumotlar</h2>
                  <p>
                    {role === "employer"
                      ? "Siz va kompaniyangiz haqidagi ma'lumotlar."
                      : "O'zingiz va tajribangiz haqidagi ma'lumotlar."}
                  </p>
                </div>
              </div>

              <form onSubmit={handleProfileSubmit} noValidate>
                {formError && (
                  <Notice type="error" className="auth-alert">
                    {formError}
                  </Notice>
                )}

                <div className="form-grid">
                  <Field label="To'liq ism" htmlFor="profile-name" error={errors.name} required>
                    <input
                      id="profile-name"
                      name="name"
                      type="text"
                      className={`input${errors.name ? " has-error" : ""}`}
                      value={profile.name}
                      onChange={(event) => setField("name", event.target.value)}
                      maxLength={60}
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name) || undefined}
                    />
                  </Field>

                  <Field label="Email" htmlFor="profile-email" hint="Email manzilni o'zgartirish mumkin emas.">
                    <input
                      id="profile-email"
                      type="email"
                      className="input"
                      value={user.email}
                      disabled
                      readOnly
                    />
                  </Field>

                  <Field
                    label="Telefon raqami"
                    htmlFor="profile-phone"
                    error={errors.phone}
                    hint="Masalan: +998 90 123 45 67"
                  >
                    <div className="input-icon-wrap">
                      <Phone size={17} className="input-icon" aria-hidden="true" />
                      <input
                        id="profile-phone"
                        name="phone"
                        type="tel"
                        className={`input has-leading-icon${errors.phone ? " has-error" : ""}`}
                        value={profile.phone}
                        onChange={(event) => setField("phone", event.target.value)}
                        placeholder="+998 90 123 45 67"
                        autoComplete="tel"
                        maxLength={30}
                        aria-invalid={Boolean(errors.phone) || undefined}
                      />
                    </div>
                  </Field>

                  <Field label="Hudud" htmlFor="profile-location" error={errors.location}>
                    <select
                      id="profile-location"
                      name="location"
                      className={`select${errors.location ? " has-error" : ""}`}
                      value={profile.location}
                      onChange={(event) => setField("location", event.target.value)}
                    >
                      <option value="">Tanlanmagan</option>
                      {LOCATIONS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                {role === "seeker" ? (
                  <>
                    <Field
                      label="O'zingiz haqingizda (bio)"
                      htmlFor="profile-bio"
                      error={errors.bio}
                      hint={`${profile.bio.length}/1000 belgi. Tajribangiz, ko'nikmalaringiz va maqsadlaringiz haqida qisqacha yozing.`}
                    >
                      <textarea
                        id="profile-bio"
                        name="bio"
                        className={`textarea${errors.bio ? " has-error" : ""}`}
                        rows={4}
                        maxLength={1000}
                        value={profile.bio}
                        onChange={(event) => setField("bio", event.target.value)}
                        placeholder="Masalan: 2 yillik tajribaga ega frontend dasturchiman. React va TypeScript bilan zamonaviy veb-ilovalar yarataman..."
                      />
                    </Field>

                    <Field
                      label="Ko'nikmalar"
                      htmlFor="profile-skills"
                      error={errors.skills}
                      hint="Vergul bilan ajratib yozing. Masalan: React, JavaScript, Figma"
                    >
                      <input
                        id="profile-skills"
                        name="skills"
                        type="text"
                        className={`input${errors.skills ? " has-error" : ""}`}
                        value={profile.skills}
                        onChange={(event) => setField("skills", event.target.value)}
                        maxLength={300}
                        placeholder="React, JavaScript, Figma"
                      />
                    </Field>
                  </>
                ) : (
                  <>
                    <div className="form-grid">
                      <Field label="Kompaniya nomi" htmlFor="profile-company" error={errors.companyName} required>
                        <div className="input-icon-wrap">
                          <Building2 size={17} className="input-icon" aria-hidden="true" />
                          <input
                            id="profile-company"
                            name="companyName"
                            type="text"
                            className={`input has-leading-icon${errors.companyName ? " has-error" : ""}`}
                            value={profile.companyName}
                            onChange={(event) => setField("companyName", event.target.value)}
                            maxLength={80}
                            autoComplete="organization"
                            aria-invalid={Boolean(errors.companyName) || undefined}
                          />
                        </div>
                      </Field>

                      <Field
                        label="Veb-sayt"
                        htmlFor="profile-website"
                        error={errors.companyWebsite}
                        hint="Masalan: novdatech.uz (ixtiyoriy)"
                      >
                        <input
                          id="profile-website"
                          name="companyWebsite"
                          type="text"
                          inputMode="url"
                          className={`input${errors.companyWebsite ? " has-error" : ""}`}
                          value={profile.companyWebsite}
                          onChange={(event) => setField("companyWebsite", event.target.value)}
                          placeholder="novdatech.uz"
                          maxLength={200}
                        />
                      </Field>

                      <Field label="Xodimlar soni" htmlFor="profile-size" error={errors.companySize}>
                        <select
                          id="profile-size"
                          name="companySize"
                          className="select"
                          value={profile.companySize}
                          onChange={(event) => setField("companySize", event.target.value)}
                        >
                          <option value="">Tanlanmagan</option>
                          {COMPANY_SIZES.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>

                    <Field
                      label="Kompaniya tavsifi"
                      htmlFor="profile-company-desc"
                      error={errors.companyDescription}
                      hint={`${profile.companyDescription.length}/1500 belgi. Kompaniya faoliyati, madaniyati va afzalliklari haqida yozing.`}
                    >
                      <textarea
                        id="profile-company-desc"
                        name="companyDescription"
                        className={`textarea${errors.companyDescription ? " has-error" : ""}`}
                        rows={4}
                        maxLength={1500}
                        value={profile.companyDescription}
                        onChange={(event) => setField("companyDescription", event.target.value)}
                        placeholder="Masalan: Novda Tech — O'zbekistondagi zamonaviy IT kompaniya bo'lib, veb va mobil ilovalar ishlab chiqadi..."
                      />
                    </Field>
                  </>
                )}

                <div className="form-actions form-actions-right">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? (
                      <>
                        <Spinner size={17} /> Saqlanmoqda...
                      </>
                    ) : (
                      <>
                        <Save size={17} aria-hidden="true" /> O'zgarishlarni saqlash
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>

            <section className="card form-card">
              <div className="form-card-head">
                <span className="form-card-icon form-card-icon-amber" aria-hidden="true">
                  <KeyRound size={20} />
                </span>
                <div>
                  <h2>Parolni o'zgartirish</h2>
                  <p>Hisobingiz xavfsizligi uchun vaqti-vaqti bilan parolni yangilab turing.</p>
                </div>
              </div>

              <form onSubmit={handlePasswordSubmit} noValidate>
                {pwError && (
                  <Notice type="error" className="auth-alert">
                    {pwError}
                  </Notice>
                )}

                <PasswordField
                  id="current-password"
                  name="currentPassword"
                  label="Joriy parol"
                  value={currentPassword}
                  onChange={(value) => {
                    setCurrentPassword(value);
                    clearPwError("currentPassword");
                    clearPwError("newPassword");
                  }}
                  error={pwErrors.currentPassword}
                  autoComplete="current-password"
                  placeholder="Hozirgi parolingiz"
                  showMeter={false}
                  required
                />

                <PasswordField
                  id="new-password"
                  name="newPassword"
                  label="Yangi parol"
                  value={newPassword}
                  onChange={(value) => {
                    setNewPassword(value);
                    clearPwError("newPassword");
                    clearPwError("confirmPassword");
                  }}
                  error={pwErrors.newPassword}
                  context={{ email: user.email, name: user.name }}
                  autoComplete="new-password"
                  placeholder="Yangi kuchli parol o'ylab toping"
                  required
                />

                <PasswordField
                  id="confirm-password"
                  name="confirmPassword"
                  label="Yangi parolni tasdiqlang"
                  value={confirmPassword}
                  onChange={(value) => {
                    setConfirmPassword(value);
                    clearPwError("confirmPassword");
                  }}
                  error={pwErrors.confirmPassword}
                  autoComplete="new-password"
                  placeholder="Yangi parolni takroran kiriting"
                  showMeter={false}
                  required
                />

                <p className="pw-note">
                  <ShieldCheck size={15} aria-hidden="true" />
                  Parol o'zgartirilgach, boshqa qurilmalardagi sessiyalar avtomatik yakunlanadi.
                </p>

                <div className="form-actions form-actions-right">
                  <button type="submit" className="btn btn-primary" disabled={pwBusy}>
                    {pwBusy ? (
                      <>
                        <Spinner size={17} /> O'zgartirilmoqda...
                      </>
                    ) : (
                      <>
                        <KeyRound size={17} aria-hidden="true" /> Parolni o'zgartirish
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
