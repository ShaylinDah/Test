// Member fields. Headers match the "Members" sheet of AISC-Member-Import-Sheet.xlsx exactly,
// so the same file can be imported and exported.

export const ROLES = ["Admin", "Executive", "Manager", "Coach", "Non-playing member (volunteer)", "Associate member", "Life Member", "Parent", "Player", "Youth player", "Junior player"] as const;
/** The three player roles. A squad is everyone whose main role is one of these. */
export const PLAYER_ROLES: readonly string[] = ["Player", "Youth player", "Junior player"];
export const isPlayer = (m: { f: Record<string, string> }) => PLAYER_ROLES.includes(m.f.loginRole);
export type Role = (typeof ROLES)[number];

export const TEAMS = ["Premier Intercity Men", "Premier Intercity Reserve Men", "Division 1 Men", "Division 3 Men A", "Division 3 Men B", "Premier Intercity Reserve Women", "Division 1 Women", "Youth U18", "Juniors Year 5 to 8", "Juniors Year 1 to 4"] as const;
export const NO_TEAM = "No team";

export const LISTS: Record<string, string[]> = {
  Roles: [...ROLES],
  MembershipTypes: ["Playing member", "Junior playing member", "Non-playing member", "Life Member", "Associate member", "Affiliate member"],
  Status: ["Active", "Pending", "Inactive", "Lapsed", "Deceased"],
  Teams: [...TEAMS, NO_TEAM],
  Positions: ["Goalkeeper", "Defender", "Midfielder", "Striker", "Utility", "Not applicable"],
  Genders: ["Female", "Male", "Another gender", "Prefer not to say"],
  YesNo: ["Yes", "No"],
  Relationships: ["Mother", "Father", "Guardian", "Grandparent", "Partner", "Sibling", "Friend", "Other"],
  Sizes: ["Kids 6", "Kids 8", "Kids 10", "Kids 12", "Kids 14", "XS", "S", "M", "L", "XL", "2XL", "3XL"],
  PayMethods: ["Bank transfer", "Card", "Cash", "PlayHQ", "Waived"],
};

export const STARTER_TAGS = ["New for 2027", "Returning player", "Lapsed member", "Committee", "Coach", "Manager", "Umpire", "Volunteer", "Team captain", "Vice captain", "Goalkeeper", "Junior", "Youth", "Senior", "Fees paid", "Fees owing", "Payment plan", "Fee waiver", "Needs uniform", "Uniform issued", "Uniform not returned", "Police vetted", "First aid certified", "No photos", "Sponsor contact", "Alumni", "Life Member", "Rep player", "NZ Indian Champs squad", "Has siblings in club", "Medical alert", "Social member"];

// Who may see a field, beyond Admin (who sees everything):
//  all     anyone allowed to see the member
//  private the member, their parent, and Admin
//  care    the member, their parent, their coach/manager, and Admin
//  admin   Admin only
export type Access = "all" | "private" | "care" | "admin";

export type Field = { key: string; header: string; group: string; list?: string; access: Access; selfEdit?: boolean; kind?: "date" | "multi" };

const F = (group: string, key: string, header: string, access: Access = "all", extra: Partial<Field> = {}): Field => ({ key, header, group, access, ...extra });

export const FIELDS: Field[] = [
  F("Login", "username", "Username"),
  F("Login", "firstName", "First name"),
  F("Login", "lastName", "Last name"),
  F("Login", "password", "Password", "admin"),
  F("Login", "loginRole", "Login role", "all", { list: "Roles" }),
  F("Login", "otherRoles", "Other roles", "all", { kind: "multi" }),
  F("Login", "roleEnds", "Role end dates", "admin"),
  F("Login", "paused", "Account paused", "admin", { list: "YesNo" }),
  F("Profile", "preferredName", "Preferred name", "all", { selfEdit: true }),
  F("Profile", "dob", "Date of birth", "care", { kind: "date" }),
  F("Profile", "gender", "Gender", "private", { list: "Genders", selfEdit: true }),
  F("Profile", "photo", "Photo file name", "all"),
  F("Contact", "email", "Email", "care", { selfEdit: true }),
  F("Contact", "mobile", "Mobile", "care", { selfEdit: true }),
  F("Contact", "street", "Street address", "private", { selfEdit: true }),
  F("Contact", "suburb", "Suburb", "private", { selfEdit: true }),
  F("Contact", "city", "City", "private", { selfEdit: true }),
  F("Contact", "postcode", "Postcode", "private", { selfEdit: true }),
  F("Membership", "membershipType", "Membership type", "all", { list: "MembershipTypes" }),
  F("Membership", "status", "Status", "all", { list: "Status" }),
  F("Membership", "memberSince", "Member since"),
  F("Membership", "seasons", "Seasons played", "all", { kind: "multi" }),
  F("Membership", "lifeYear", "Life member year"),
  F("Membership", "feesPaid", "Fees paid 2027", "private", { list: "YesNo" }),
  F("Membership", "amountPaid", "Amount paid (NZ$)", "private"),
  F("Membership", "paymentDate", "Payment date", "private", { kind: "date" }),
  F("Membership", "paymentMethod", "Payment method", "private", { list: "PayMethods" }),
  F("Hockey", "team", "Team", "all", { list: "Teams" }),
  F("Hockey", "staffTeams", "Teams they coach or manage", "all", { kind: "multi" }),
  F("Hockey", "position", "Position", "all", { list: "Positions" }),
  F("Hockey", "shirtNumber", "Shirt number"),
  F("Hockey", "playhqId", "PlayHQ / Hockey NZ ID", "care"),
  F("Hockey", "qualification", "Coaching or umpire qualification"),
  F("Junior and parent", "school", "School", "care", { selfEdit: true }),
  F("Junior and parent", "guardianName", "Parent/guardian name", "care", { selfEdit: true }),
  F("Junior and parent", "guardianEmail", "Parent/guardian email", "care", { selfEdit: true }),
  F("Junior and parent", "guardianMobile", "Parent/guardian mobile", "care", { selfEdit: true }),
  F("Junior and parent", "guardianRelationship", "Parent/guardian relationship", "care", { list: "Relationships", selfEdit: true }),
  F("Junior and parent", "children", "Linked children (usernames)", "private", { kind: "multi" }),
  F("Emergency and medical", "emergencyName", "Emergency contact name", "care", { selfEdit: true }),
  F("Emergency and medical", "emergencyMobile", "Emergency contact mobile", "care", { selfEdit: true }),
  F("Emergency and medical", "emergencyRelationship", "Emergency contact relationship", "care", { list: "Relationships", selfEdit: true }),
  F("Emergency and medical", "medical", "Medical notes", "care", { selfEdit: true }),
  F("Volunteer", "volunteerRoles", "Volunteer roles", "all", { kind: "multi" }),
  F("Volunteer", "policeVet", "Police vet date", "private", { kind: "date" }),
  F("Volunteer", "firstAid", "First aid expiry", "private", { kind: "date" }),
  F("Uniform", "shirtSize", "Shirt size", "all", { list: "Sizes", selfEdit: true }),
  F("Uniform", "shortsSize", "Shorts/skirt size", "all", { list: "Sizes", selfEdit: true }),
  F("Uniform", "itemsIssued", "Items issued", "care"),
  F("Uniform", "issueDate", "Issue date", "care", { kind: "date" }),
  F("Uniform", "returned", "Returned", "care", { list: "YesNo" }),
  F("Consent", "photoConsent", "Photo consent", "all", { list: "YesNo", selfEdit: true }),
  F("Consent", "emailConsent", "Email consent", "private", { list: "YesNo", selfEdit: true }),
  F("Consent", "privacyDate", "Privacy consent date", "private", { kind: "date" }),
  F("Tags and notes", "tags", "Tags", "all", { kind: "multi" }),
  F("Tags and notes", "notes", "Notes", "admin"),
];

export const FIELD_GROUPS = Array.from(new Set(FIELDS.map((f) => f.group)));
export const headerToKey = new Map(FIELDS.map((f) => [f.header.toLowerCase(), f.key]));

export function splitList(v?: string) {
  return (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

const clean = (s: string) => {
  const t = s.trim().toLowerCase().replace(/(^|[\s\-'.])\p{L}/gu, (m) => m.toUpperCase());
  return t.replace(/[\s\-'.]/g, "");
};

// Same rule as the sheet: First name + first 3 letters of last name + row number (001 to 999).
export function makeUsername(first: string, last: string, n: number) {
  if (!first.trim() || !last.trim()) return "";
  return clean(first) + clean(last).slice(0, 3) + String(n).padStart(3, "0");
}
