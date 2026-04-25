const validateIndianPhone = (phone) => {
  if (!/^\d{10}$/.test(phone)) {
    throw new Error('Phone number must be exactly 10 digits');
  }
  return true;
};

module.exports = { validateIndianPhone };
