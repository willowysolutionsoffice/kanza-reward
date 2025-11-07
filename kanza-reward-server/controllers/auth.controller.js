export const registerUser = async (req, res) => {
  try {
    // logic
    res.status(201).json({ message: "User registered" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    // logic
    res.status(200).json({ message: "User logged in" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
