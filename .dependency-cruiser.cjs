/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "web-no-pdf-lib",
      severity: "error",
      from: { path: "^apps/web" },
      to: { path: "pdf-lib" },
    },
    {
      name: "web-no-pdfjs",
      severity: "error",
      from: { path: "^apps/web" },
      to: { path: "pdfjs-dist" },
    },
    {
      name: "core-no-pdf-lib",
      severity: "error",
      from: { path: "^packages/conversion-core" },
      to: { path: "pdf-lib|pdfjs-dist" },
    },
    {
      name: "inspector-no-engines",
      severity: "error",
      from: { path: "^packages/file-inspector" },
      to: { path: "^packages/(pdf-engine|image-engine|text-engine)" },
    },
  ],
  options: {
    tsPreCompilationDeps: true,
    combinedDependencies: true,
    exclude: {
      path: "node_modules|dist|\\.next",
    },
  },
};
