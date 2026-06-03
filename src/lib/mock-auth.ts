export type MockRole = "HOST" | "CHEF";

export const mockSession = {
  user: {
    id: "user_maya",
    name: "Maya Chen",
    email: "maya@chefhosts.test",
    city: "Brooklyn, NY",
    roles: ["HOST"] satisfies MockRole[],
  },
};

export function getMockSession() {
  return mockSession;
}
