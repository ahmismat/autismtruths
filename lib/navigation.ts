export interface NavDropdownItem {
  label: string;
  href: string;
}

export interface NavCategory {
  id: string;
  label: string;
  shortLabel: string;
  tagline: string;
  color: string;
  softBg: string;
  href: string;
  items: NavDropdownItem[];
}

export const PRIMARY_NAV: NavCategory[] = [
  {
    id: "about",
    label: "About Autism Truths",
    shortLabel: "About",
    tagline: "Mission, Dr. Ram Kairam, and how to get in touch.",
    color: "#DF772E",
    softBg: "#FFF5EC",
    href: "/about/",
    items: [
      { label: "What is Autism Truths?", href: "/what_is_autismtruths/" },
      { label: "Ram Kairam, MD", href: "/ram_kairam_md/" },
      { label: "YouTube Video Lectures", href: "/youtube/" },
      { label: "Contact Autism Truths", href: "/contact_autism_truths/" },
    ],
  },
  {
    id: "understanding",
    label: "Understanding Autism",
    shortLabel: "Understanding",
    tagline: "Signs, symptoms, genetics, DSM-V, and scientific research.",
    color: "#0A6C8F",
    softBg: "#EDF8FC",
    href: "/understanding/",
    items: [
      { label: "What is autism?", href: "/whatIsAutism/" },
      { label: "Simon Baron-Cohen", href: "/Simon_Baron_Cohen/" },
      { label: "Signs and Symptoms", href: "/SignsAndSymtoms/" },
      { label: "Causes", href: "/causes/" },
      { label: "Comorbid conditions", href: "/co_morbid_conditions/" },
      { label: "DSM-V", href: "/dms_v/" },
    ],
  },
  {
    id: "treatments",
    label: "Treatments",
    shortLabel: "Treatments",
    tagline: "Evidence-based therapies, symptom care, and unproven claims.",
    color: "#0E7C7B",
    softBg: "#ECF9F8",
    href: "/treatments/",
    items: [
      { label: "Evidence Based", href: "/evidence_based/" },
      { label: "Possible Benefit", href: "/possible_benefit/" },
      { label: "Unproven / Dangerous", href: "/unproven_dangerous/" },
      { label: "For Symptoms", href: "/for_symptoms/" },
      { label: "Summary of Treatments", href: "/SummaryofTreatmentsforAutismRamKairamMD/" },
    ],
  },
  {
    id: "education",
    label: "Education",
    shortLabel: "Education",
    tagline: "Early Intervention, CPSE, NYC DOE guides, and IEPs.",
    color: "#2E7D32",
    softBg: "#EFF8F0",
    href: "/education/",
    items: [
      { label: "Early Intervention (EI)", href: "/early_intervention/" },
      {
        label: "Committee for Preschool Education (CPSE)",
        href: "/committee_for_preschool_education/",
      },
      {
        label: "DOE of NYC & General Information",
        href: "/department_of_education_of_newyork_city/",
      },
      {
        label: "Individualized Education Plan (IEP)",
        href: "/individualized_education_plan/",
      },
    ],
  },
  {
    id: "family",
    label: "Family Support",
    shortLabel: "Family Support",
    tagline: "Caregiver guidance, New York directories, and support groups.",
    color: "#A6006D",
    softBg: "#FDF0F8",
    href: "/family-support/",
    items: [
      { label: "Managing Autism & Family Support", href: "/managing/" },
      { label: "New York Resources", href: "/newyorkrespurces/" },
      { label: "Autism Support Groups", href: "/Autism_Support_Groups/" },
      {
        label: "Autism Speaks Directory (NY)",
        href: "/AutismSpeaksDirectoryofResourcesinNY/",
      },
    ],
  },
];

export const USEFUL_LINKS = [
  { label: "CDC Autism", href: "https://www.cdc.gov/autism/" },
  { label: "NIH (NICHD)", href: "https://www.nichd.nih.gov/health/topics/autism" },
  {
    label: "NIMH",
    href: "https://www.nimh.nih.gov/health/topics/autism-spectrum-disorders-asd",
  },
  { label: "Autism Speaks", href: "https://www.autismspeaks.org/" },
];

export interface SocialLinkItem {
  id: "facebook" | "x" | "youtube" | "podcasts";
  label: string;
  href: string;
  external: boolean;
}

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/pages/autismTruths/198421303548817",
    external: true,
  },
  {
    id: "x",
    label: "X (Twitter)",
    href: "https://x.com/autismtruths",
    external: true,
  },
  {
    id: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/@autismtruths3959",
    external: true,
  },
  {
    id: "podcasts",
    label: "Audio & Research Index",
    href: "/Simon_Baron_Cohen/",
    external: false,
  },
];
