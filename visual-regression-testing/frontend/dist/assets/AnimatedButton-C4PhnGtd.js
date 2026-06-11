import{j as s,m as a,d as f}from"./index-DzNUgQ3p.js";const i={primary:"bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 focus:ring-blue-500",secondary:"bg-slate-700 hover:bg-slate-600 text-slate-100 shadow-lg shadow-slate-700/25 focus:ring-slate-500",danger:"bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/25 focus:ring-red-500",success:"bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/25 focus:ring-emerald-500"};function m({children:o,onClick:r,variant:n="primary",isLoading:t=!1,disabled:l=!1,className:d="",...c}){const e=l||t,u=i[n]||i.primary;return s.jsxs(a.button,{whileHover:e?{}:{scale:1.02},whileTap:e?{}:{scale:.95},transition:{type:"spring",stiffness:400,damping:17},onClick:e?void 0:r,disabled:e,className:`
        inline-flex items-center justify-center gap-2
        rounded-xl px-5 py-2.5
        text-sm font-semibold tracking-wide
        transition-colors duration-200
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900
        disabled:opacity-50 disabled:cursor-not-allowed
        ${u}
        ${d}
      `,...c,children:[t&&s.jsx(a.span,{animate:{rotate:360},transition:{repeat:1/0,duration:.75,ease:"linear"},className:"inline-flex",children:s.jsx(f,{className:"h-4 w-4"})}),o]})}export{m as A};
