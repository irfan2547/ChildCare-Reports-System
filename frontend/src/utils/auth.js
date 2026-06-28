export const getUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const getRole = () => {
  const user = getUser();
  return user ? user.role : null;
};

export const isAdmin = () => getRole() === "admin";
export const isStaff = () => getRole() === "staff";
export const isViewer = () => getRole() === "viewer";