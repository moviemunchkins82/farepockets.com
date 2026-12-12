// FarePockets' official social profiles: shown in the footer and the About page,
// and listed as `sameAs` in the Organization structured data.
export interface SocialProfile {
  name: "Instagram" | "Facebook";
  url: string;
}

export const SOCIAL_PROFILES: SocialProfile[] = [
  { name: "Instagram", url: "https://www.instagram.com/farepockets/" },
  { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61597214472428" },
];
