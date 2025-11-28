export const getToken = () => {
  return localStorage.getItem("adminToken");
};

// Kiểm tra đã đăng nhập chưa
export const isAuthenticated = () => {
  return !!getToken();
};

// Lưu thông tin đăng nhập
export const login = (token, account) => {
  localStorage.setItem("adminToken", token);

  if (account) {
    localStorage.setItem("adminAccount", JSON.stringify(account));
  }
};

// Đăng xuất
export const logout = () => {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminAccount");
};
