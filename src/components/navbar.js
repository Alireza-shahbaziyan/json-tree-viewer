export function renderNavbar(githubUrl) {
    const nav = document.createElement("nav");
    nav.className =
      " flex justify-between items-center shadow-md rounded-2xl mb-6 p-4 bg-indigo-600 text-white "; 
  
    const title = document.createElement("h1");
    title.textContent = "JSON Tree Viewer";
    title.className = "font-bold text-lg";
  
    const link = document.createElement("a");
    link.href = githubUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "GitHub";
    link.className =
      "bg-white text-indigo-600 rounded-2xl px-3 py-1 font-medium hover:bg-indigo-100 transition";
  
    nav.appendChild(title);
    nav.appendChild(link);
    return nav;
  }
  