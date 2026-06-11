import{c as a,u as s,k as l,C as b,j as r,m}from"./index-DzNUgQ3p.js";/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]],g=a("circle-check",p);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=[["path",{d:"M12 2v4",key:"3427ic"}],["path",{d:"m16.2 7.8 2.9-2.9",key:"r700ao"}],["path",{d:"M18 12h4",key:"wj9ykh"}],["path",{d:"m16.2 16.2 2.9 2.9",key:"1bxg5t"}],["path",{d:"M12 18v4",key:"jadmvz"}],["path",{d:"m4.9 19.1 2.9-2.9",key:"bwix9q"}],["path",{d:"M2 12h4",key:"j09sii"}],["path",{d:"m4.9 4.9 2.9 2.9",key:"giyufr"}]],h=a("loader",x);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u=[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]],y=a("triangle-alert",u),d={passed:{icon:b,bg:"bg-emerald-500/15",text:"text-emerald-400",border:"border-emerald-500/30"},completed:{icon:g,bg:"bg-emerald-500/15",text:"text-emerald-400",border:"border-emerald-500/30"},failed:{icon:l,bg:"bg-red-500/15",text:"text-red-400",border:"border-red-500/30"},needs_review:{icon:y,bg:"bg-amber-500/15",text:"text-amber-400",border:"border-amber-500/30"},running:{icon:h,bg:"bg-blue-500/15",text:"text-blue-400",border:"border-blue-500/30"}};function f({status:t}){const{t:i}=s(),n=d[t]?t:"needs_review",e=d[n],c=e.icon,o=r.jsxs("span",{className:`
        inline-flex items-center gap-1.5
        rounded-full border px-3 py-1
        text-xs font-semibold tracking-wide
        ${e.bg} ${e.text} ${e.border}
      `,children:[r.jsx(c,{className:"h-3.5 w-3.5"}),i(`status.${n}`)]});return t==="running"?r.jsx(m.span,{animate:{opacity:[.5,1,.5]},transition:{repeat:1/0,duration:1.8,ease:"easeInOut"},className:"inline-flex",children:o}):o}export{g as C,f as R,y as T};
