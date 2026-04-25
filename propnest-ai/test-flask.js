(async () => {
  try {
    const response = await fetch('http://127.0.0.1:8000/');
    const result = await response.json();
    console.log(result);
  } catch(e) {
    console.log(e.message);
  }
})();
