import service from 'auth/FetchInterceptor';

// Soft delete on the server: history and bookings keep the old name.
export const deleteUser = (id) => service.delete(`/api/v1/admin/user/${id}`);

export const deleteBranch = (id) =>
  service.delete(`/api/v1/admin/branch/${id}`);

export const deleteCustomer = (id) =>
  service.delete(`/api/v1/admin/customer/${id}`);

export const deleteMasterMachine = (id) =>
  service.delete(`/api/v1/admin/master-machine/${id}`);
