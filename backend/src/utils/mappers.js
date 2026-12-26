/** DB qatorlarini API javobiga aylantiruvchi funksiyalar. */

export function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone || "",
    location: row.location || "",
    bio: row.bio || "",
    skills: row.skills || "",
    companyName: row.company_name || "",
    companyWebsite: row.company_website || "",
    companySize: row.company_size || "",
    companyDescription: row.company_description || "",
    createdAt: row.created_at,
  };
}

export function mapJob(row) {
  if (!row) return null;
  return {
    id: row.id,
    employerId: row.employer_id,
    title: row.title,
    category: row.category,
    location: row.location,
    employmentType: row.employment_type,
    experienceLevel: row.experience_level,
    salaryMin: row.salary_min ?? null,
    salaryMax: row.salary_max ?? null,
    description: row.description,
    requirements: row.requirements || "",
    benefits: row.benefits || "",
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    companyName: row.company_name || "",
    companyWebsite: row.company_website || "",
    companySize: row.company_size || "",
    companyDescription: row.company_description || "",
  };
}

export function mapSeekerApplication(row) {
  return {
    id: row.id,
    status: row.status,
    coverLetter: row.cover_letter,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    job: {
      id: row.job_id,
      title: row.title,
      category: row.category,
      location: row.location,
      employmentType: row.employment_type,
      experienceLevel: row.experience_level,
      salaryMin: row.salary_min ?? null,
      salaryMax: row.salary_max ?? null,
      status: row.job_status,
      companyName: row.company_name || "",
    },
  };
}

export function mapEmployerApplication(row) {
  return {
    id: row.id,
    status: row.status,
    coverLetter: row.cover_letter,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    applicant: {
      id: row.seeker_id,
      name: row.applicant_name,
      email: row.applicant_email,
      phone: row.applicant_phone || "",
      location: row.applicant_location || "",
      bio: row.applicant_bio || "",
      skills: row.applicant_skills || "",
    },
  };
}
