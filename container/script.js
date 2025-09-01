function loadMicroFrontend(name, url) {
  const container = document.getElementById('micro-frontend-container');
  const scriptId = `micro-frontend-script-${name}`;

  // Remove previous script if any
  const existingScript = document.getElementById(scriptId);
  if (existingScript) {
    existingScript.remove();
  }

  const script = document.createElement('script');
  script.id = scriptId;
  script.src = url;
  script.onload = () => {
    // Assuming the micro-frontend exposes a render function
    window[`render${name}`](container);
  };
  document.body.appendChild(script);
}

document.getElementById('load-mf1').addEventListener('click', () => {
  loadMicroFrontend('MicroFrontend1', 'http://localhost:8081/script.js');
});

document.getElementById('load-mf2').addEventListener('click', () => {
  loadMicroFrontend('MicroFrontend2', 'http://localhost:8082/script.js');
});