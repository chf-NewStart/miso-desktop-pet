"use strict";(()=>{const Z="#2e2320",O1={desk:"light"},$2=0;function v1(){return O1.desk==="dark"?"rgba(0,0,0,0.44)":"rgba(42,32,26,0.18)"}function ot(t){return O1.desk==="dark"?`<filter id="${t}" x="-12%" y="-12%" width="124%" height="124%">
             <feDropShadow dx="0" dy="0" stdDeviation="0.9" flood-color="#F2ECE2" flood-opacity="0.28"/>
           </filter>`:`<filter id="${t}" x="-10%" y="-10%" width="120%" height="120%">
             <feDropShadow dx="0" dy="1.5" stdDeviation="1" flood-color="#2E2320" flood-opacity="0.1"/>
           </filter>`}function xt(t,n,o){const a=t==="break",l=t==="signature"||a,e=a?"#B4999D":"#353745",s=a?"#C0A8AA":"#2C2F3B",r=a?"#E7C7C1":"#545B6D",f=a?`
        <path d="M35,96 L33,106 L50,106 L53,100 L59,100 L62,106 L79,106 L77,96 Z" fill="#8EA2B2" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="37" y="105" width="9" height="6" fill="#E8B692" stroke="${Z}" stroke-width="2.6"/>
        <rect x="66" y="105" width="9" height="6" fill="#E8B692" stroke="${Z}" stroke-width="2.6"/>
        <path d="M27,110 Q32,106 47,108 L48,115 Q37,117 26,115 Q25,112 27,110 Z" fill="#353844" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M27,113.5 L47,113.5" stroke="#F4EFE6" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M64,108 Q79,106 85,110 Q87,112 86,115 Q75,117 64,115 Z" fill="#353844" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M65,113.5 L85,113.5" stroke="#F4EFE6" stroke-width="2.5" stroke-linecap="round"/>
      `:l?`
        <path d="M36,96 L33,110 L47,110 L51,98 L61,98 L65,110 L79,110 L76,96 Z" fill="#2A2D36" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M27,110 Q32,106 47,108 L48,115 Q37,117 26,115 Q25,112 27,110 Z" fill="#353844" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M27,113.5 L47,113.5" stroke="#F4EFE6" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M64,108 Q79,106 85,110 Q87,112 86,115 Q75,117 64,115 Z" fill="#353844" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M65,113.5 L85,113.5" stroke="#F4EFE6" stroke-width="2.5" stroke-linecap="round"/>
      `:`
        <path d="M38,96 L37,110 L51,110 L54,99 L58,99 L61,110 L75,110 L74,96 Z" fill="#2A2D36" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M32,110 Q37,106 51,108 L52,115 Q42,117 31,115 Q30,112 32,110 Z" fill="#353844" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M32,113.5 L51,113.5" stroke="#F4EFE6" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M60,108 Q74,106 80,110 Q82,112 81,115 Q70,117 60,115 Z" fill="#353844" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M61,113.5 L80,113.5" stroke="#F4EFE6" stroke-width="2.5" stroke-linecap="round"/>
      `,d=(h,u,p,k)=>`
        <g id="${o}-h-fist-${h?"r":"l"}">
          <g transform="translate(${u} ${p}) scale(${h?-1:1} 1) rotate(${k})" stroke-linecap="round" stroke-linejoin="round">
            <path d="M-5.8 10.5 L-5.8 4.5 Q-7.8 .1 -7.4 -5.8 L-6.2 -9.4 Q-5.8 -10.9 -3.6 -11 L-.6 -11.4 Q1.2 -11.6 2.7 -10.1 L6.9 -6.8 Q8.2 -5.8 7.7 -3.7 L7 -1.9 Q7.7 -.2 6 1.6 L4.5 2.9 L5.4 6.5 L5.7 10.9Z" fill="#E43035" stroke="${Z}" stroke-width="2.8"/>
            <path d="M-.4 -10.1 L5.8 -6 Q7 -4.9 5.7 -2.3 Q6.5 .3 3 2.2 L4.2 6.5 L-4.8 7 L-4.8 3 Q.4 1.8 .8 -3.4Z" fill="#B51F2D"/>
            <path d="M-5.7 -5.8 L-4.7 -9.2 L-.1 -9.8 L1.2 -8.7 L-1.5 -5.4 Z" fill="#F95549"/>
            <path d="M-4.6 -7.6 Q-3.7 -8.8 -.9 -8.7" stroke="#FF9980" stroke-width="1.9" fill="none"/>
            <path d="M-6.1 -4.3 Q-1.7 -4 1.6 -6.3 M-5.5 -.9 L1.8 -2.6 M-4.8 3.7 L3.8 6" fill="none" stroke="#911928" stroke-width="1.55"/>
            <path d="M-5.5 .1 L2.3 2.7 L3.7 5.4 L-4.7 2.7Z" fill="#FC5646"/>
            <path d="M3.3 -5.1 L5.6 -3.9 M6.9 -2 Q5.3 -.3 2.8 -.5" stroke="#761729" fill="none" stroke-width="1.65"/>
            <path d="M-6.4 7 Q-.8 8.1 6 6.6 L6.1 11.4 Q.1 13 -6.4 11.6Z" fill="#242630" stroke="${Z}" stroke-width="2.1"/>
            <path d="M-4.1 9.5 L-1.1 9.6" stroke="#82818A" stroke-width="1.25"/>
          </g>
        </g>`,i=l?`
        <g id="${o}-h-guard">
          ${a?d(!1,37,69,25)+d(!0,76,62.5,14):d(!1,35,70,18)+d(!0,77,66.5,17)}
        </g>`:"";let $="",c="";t==="signature"?$=`
          <path d="M31,71 Q56,64 81,71 L79,98 Q56,102 33,98 Z" fill="#782439" stroke="${Z}" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M64,70 L79,72 L78,97 Q66,99 58,98 Q66,87 64,70 Z" fill="#591828" opacity="0.55"/>
          <path d="M34,69 Q56,77 78,69 Q79,63 72,62 Q56,68 40,62 Q33,63 34,69 Z" fill="#5E1A2B" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M44,81 Q56,77.5 68,81" fill="none" stroke="#EFE8DF" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3.2 2.4" opacity="0.88"/>
          <path d="M49,73 L48.5,85 M63,73 L63.5,84" stroke="${Z}" stroke-width="2" stroke-linecap="round"/>
          <path d="M41,87 L71,87 L73,96 L39,96 Z" fill="#631C2E" stroke="${Z}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M33 72 C25 71 21 85 25 90 Q32 96 40 86 L39 78Z M79 70 C87 71 92 85 87 89 Q79 94 72 85 L73 77 Z" fill="#81273C" stroke="${Z}" stroke-width="3.1" stroke-linejoin="round"/>
          <path d="M27 87 Q32 90 36 85 M84 85 Q80 88 76 84" stroke="#55172A" stroke-width="2.3" fill="none" stroke-linecap="round"/>
        `:t==="happy"?($=`
          <path d="M31,70 Q56,64 81,70 L79,98 Q56,102 33,98 Z" fill="#782439" stroke="${Z}" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M64,70 L79,71 L78,97 Q66,99 58,98 Q66,87 64,70 Z" fill="#591828" opacity="0.55"/>
          <path d="M34,69 Q56,77 78,69 Q79,63 72,62 Q56,68 40,62 Q33,63 34,69 Z" fill="#5E1A2B" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M44,80 Q56,76.5 68,80" fill="none" stroke="#EFE8DF" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3.2 2.4" opacity="0.88"/>
          <path d="M49,73 L48.5,85 M63,73 L63.5,84" stroke="${Z}" stroke-width="2" stroke-linecap="round"/>
          <path d="M32,73 Q21,81 26,91 Q32,94 42,92" fill="#782439" stroke="${Z}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M80,73 Q89,82 86,93 L77,92" fill="#782439" stroke="${Z}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="81.5" cy="94" r="4.5" fill="#F2C6A2" stroke="${Z}" stroke-width="2.6"/>
          <path d="M40,86 L72,86 L73,96 L39,96 Z" fill="#631C2E" stroke="${Z}" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M40,87 L43,94" stroke="${Z}" stroke-width="2.4" stroke-linecap="round"/>
        `,c=`
          <g transform="translate(93 15)"><g class="float-hint">
            <path d="M0,9 L0,0 L7,-2 L7,7" fill="none" stroke="${O1.desk==="dark"?"#F0E9DC":"#3C322E"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <ellipse cx="-2" cy="9.5" rx="2.6" ry="1.8" fill="${O1.desk==="dark"?"#F0E9DC":"#3C322E"}"/>
          </g></g>
        `):$=`
          <path d="M36,70 Q23,73 24,86 Q28,90 37,87 Z" fill="#F2C6A2" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M76,70 Q88,72 87,85 Q83,91 75,87 Z" fill="#F2C6A2" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M37,69 Q56,74 75,69 L77,92 Q56,95 35,92 Z" fill="#464A54" stroke="${Z}" stroke-width="3.1" stroke-linejoin="round"/>
          <path d="M44,69 Q56,77 68,69" fill="#F2C6A2" stroke="${Z}" stroke-width="2.6"/>
          <path d="M46,77 L46,89 M56,78 L56,90 M66,77 L66,89" stroke="#343842" stroke-width="1.4" opacity="0.5"/>
          <path d="M32,90 Q56,93 80,90 L82,98 Q56,101 30,98 Z" fill="#742136" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M47,92 L43,103 L51,103 L56,96 L61,103 L69,103 L65,92 Z" fill="#5D192B" stroke="${Z}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M26 76 Q19 87 26 91 Q33 95 38 85 L39 79 Z M73 72 L75 82 Q79 94 87 89 Q92 86 86 70Z" fill="#F2C6A2" stroke="${Z}" stroke-width="2.9" stroke-linejoin="round"/>
        `;let Q="";n&&t!=="signature"?Q=`
          <path d="M38,40.5 Q43.5,38.5 49.5,40.2 M62.5,40.2 Q68.5,38.5 74,40.5" fill="none" stroke="${Z}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M39.5,48.5 Q44.5,50 49.5,48.5 M62.5,48.5 Q67.5,50 72.5,48.5" fill="none" stroke="${Z}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M54.5,53.5 Q56,55 58,53.5" fill="none" stroke="#C58B68" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M50,60 Q56,60.5 62,59.5" fill="none" stroke="${Z}" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M53.5,63 Q56,64.2 58.8,63" fill="none" stroke="#C9886E" stroke-width="1.6" stroke-linecap="round"/>
        `:t==="signature"?Q=`
          <path d="M38,40.5 Q44,38.2 50,40.2" fill="none" stroke="${Z}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M62,39.2 Q68,36.8 74,39.5" fill="none" stroke="${Z}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M39,46.8 Q44.5,45.2 49.5,47" fill="none" stroke="${Z}" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="44.5" cy="49" rx="3.1" ry="2.6" fill="${Z}"/>
          <circle cx="43.5" cy="48.2" r="0.95" fill="#FFFDF9"/>
          <path d="M62.5,48.2 Q67.8,44.2 73.2,48" fill="none" stroke="${Z}" stroke-width="3.1" stroke-linecap="round"/>
          <path d="M63.5,50.5 Q67.8,49.5 72,50.5" fill="none" stroke="#D59A78" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
          <path d="M54.2,53.2 Q56.2,55.2 58.3,53.2" fill="none" stroke="#C48866" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M49.5,60.2 Q56.5,61.6 63.5,58" fill="none" stroke="${Z}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M53.5,63.2 Q56.5,64.4 59.5,62.8" fill="none" stroke="#C9876E" stroke-width="1.7" stroke-linecap="round"/>
        `:t==="happy"?Q=`
          <path d="M38,40.5 Q44,38.4 50,40.2 M62,40.2 Q68,38.4 74,40.5" fill="none" stroke="${Z}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M39,46.5 Q44.5,45.2 49.5,46.8 M62.5,46.8 Q67.5,45.2 73,46.5" fill="none" stroke="${Z}" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="44.4" cy="48.8" rx="3" ry="2.4" fill="${Z}"/>
          <ellipse cx="67.6" cy="48.8" rx="3" ry="2.4" fill="${Z}"/>
          <circle cx="43.5" cy="48.1" r="0.9" fill="#FFFDF9"/>
          <circle cx="66.7" cy="48.1" r="0.9" fill="#FFFDF9"/>
          <path d="M40.5,52.2 Q44.5,53 48.5,52.2 M63.5,52.2 Q67.5,53 71.5,52.2" fill="none" stroke="#D59A78" stroke-width="1.2" stroke-linecap="round" opacity="0.65"/>
          <path d="M54.2,53.4 Q56,55 58,53.4" fill="none" stroke="#C48866" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M50,59.8 Q56,60.6 62,59.6" fill="none" stroke="${Z}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M53.2,62.8 Q56,64.2 59,62.8" fill="none" stroke="#C9876E" stroke-width="1.7" stroke-linecap="round"/>
        `:Q=`
          <path d="M38,39.5 Q44,38.2 50,40.6 M62,40.6 Q68,38.2 74,39.5" fill="none" stroke="${Z}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M39,46.8 L49.5,47.5 M62.5,47.5 L73,46.8" fill="none" stroke="${Z}" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="44.8" cy="49.2" rx="3" ry="2.3" fill="${Z}"/>
          <ellipse cx="67.2" cy="49.2" rx="3" ry="2.3" fill="${Z}"/>
          <circle cx="43.9" cy="48.5" r="0.9" fill="#FFFDF9"/>
          <circle cx="66.3" cy="48.5" r="0.9" fill="#FFFDF9"/>
          <path d="M54.2,53.2 Q56,55 58,53.2" fill="none" stroke="#C48866" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M50,60 Q56.5,62 63,58.8" fill="none" stroke="${Z}" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M53.5,63.2 Q56.3,64.4 59.2,63" fill="none" stroke="#C9876E" stroke-width="1.7" stroke-linecap="round"/>
        `;const P=a?"":`
        <g fill="none" stroke-linecap="round">
          <path d="M23 42 Q17 18 44 15 M89 42 Q95 20 70 15" stroke="${Z}" stroke-width="5.7"/>
          <path d="M23 40 Q17 18 44 15 M89 40 Q95 20 70 15" stroke="#808591" stroke-width="2.1"/>
        </g>
        ${[!1,!0].map(h=>`
          <g transform="${h?"translate(112 0) scale(-1 1)":""}">
            <rect x="16" y="35" width="14" height="22" rx="6" fill="#272938" stroke="${Z}" stroke-width="3.1"/>
            <path d="M24.5 37.5 L24.5 54" stroke="#484B5B" stroke-width="1.4" stroke-linecap="round"/>
            <path d="M19.5 42 L19.5 49" stroke="#888E9C" stroke-width="2.2" stroke-linecap="round"/>
          </g>`).join("")}`,g=`
        <g stroke-linecap="round" stroke-linejoin="round">
          <path d="M26 27 Q23 22 26 18 Q24 11 32 8 Q38 4 45 5 Q53 2.2 60 4.8 C76 5 85 13 86 26 L70 29 Z" fill="${e}" stroke="${Z}" stroke-width="3.1"/>
          <path d="M29.5 16 Q31 10 43 8 Q37 12 37 16 Q41 13 50 12 Q38 16 34 22 L28 23 Q31 19 35 18 Z" fill="${r}" opacity=".4"/>
          <path d="M68 8 Q76 12 77 22 L84 24 Q82 13 68 8Z" fill="#352128" opacity=".21"/>
          <path d="M41 19 Q42 13 47 9 M53 17 Q53 12 55 8 M65 17 Q65 13 63 9 M74 19 Q73 15 71 13" fill="none" stroke="${r}" stroke-width="1.7" opacity=".73"/>
          <path d="M24 27 Q24 24 27 23 C39 19 67 17 84 21 Q87 22 87.5 25 L88 32 Q88 35 85 35.6 Q56 32 28 38 Q24 38 24 35 Z" fill="${s}" stroke="${Z}" stroke-width="3.1"/>
          <path d="M28 27 Q51 20 83 24" stroke="${r}" fill="none" stroke-width="1.35" opacity=".8"/>
          <path d="M29 28 l.6 5 M33 27 l.7 5.6 M37 26 l.7 6 M41 25.5 l.6 6 M45 25 l.6 6 M49 24.7 l.5 6 M53 24.6 l.4 6 M57 24.6 l.3 5.7 M61 24.6 l.2 5.7 M65 24.6 l.1 5.7 M69 24.6 l-.1 5.9 M73 24.8 l-.2 5.9 M77 25 l-.2 6 M81 25.7 l-.2 5.7 M84.4 26.2 l-.2 5.5" stroke="${r}" stroke-width="1.4" opacity=".78"/>
          <g transform="${a?"translate(67 21.4) rotate(4)":"translate(33.5 24.2) rotate(-8)"}">
            <rect width="10" height="10.5" rx="1.5" fill="${a?"#FFF2D9":"#E6E4D9"}" stroke="${Z}" stroke-width="1.35"/>
            ${a?'<path d="M7.4 3.3 A3 3 0 1 0 7.9 6 Q4 6.9 7.4 3.3" fill="#DA8B38"/>':'<path d="M2.2 7.5 L4.1 3.2 L5.7 6 L7.7 3.5 M7.7 6.7 l.1.8" stroke="#30313B" stroke-width="1.65" fill="none"/>'}
          </g>
        </g>`;return`
        <defs>${ot(`${o}-f-h`)}</defs>
        <ellipse cx="56" cy="117" rx="30" ry="5" fill="${v1()}"/>
        <g filter="url(#${o}-f-h)">
          ${f}
          <g id="${o}-h-torso">${$}</g>
          <g id="${o}-h-head">
            ${a?`
              <circle cx="26.5" cy="48" r="6" fill="#E8B692" stroke="${Z}" stroke-width="3"/>
              <circle cx="85.5" cy="48" r="6" fill="#E8B692" stroke="${Z}" stroke-width="3"/>
            `:""}
            ${P}
            <path d="M28,35 C27,59 37,69.5 56,69.5 C75,69.5 85,59 84,35 Z" fill="#F2C6A2" stroke="${Z}" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M29.5 35 L82.5 33 L82.5 38 Q56 35 29.5 41Z" fill="#DBA37E" opacity="0.55"/>
            <ellipse cx="37.5" cy="55.5" rx="5.5" ry="3.2" fill="#E89682" opacity="0.46"/>
            <ellipse cx="74.5" cy="55.5" rx="5.5" ry="3.2" fill="#E89682" opacity="0.46"/>
            ${Q}
            ${g}
          </g>
          ${i}
          ${c}
        </g>
      `}function wt(t,n,o,a=0,l=null){const e=`${o}-it-plaid`,s=`${o}-it-lava-g`,r=`
        <defs>
          ${ot(`${o}-f-it`)}
          <pattern id="${e}" width="15" height="14" patternUnits="userSpaceOnUse">
            <rect width="15" height="14" fill="#36534c"/>
            <rect x="2" width="5" height="14" fill="#9f7644" opacity=".67"/>
            <rect x="7" width="1.1" height="14" fill="#fddea3" opacity=".55"/>
            <rect y="3" width="15" height="4.5" fill="#c28c54" opacity=".64"/>
            <rect y="7.5" width="15" height="1" fill="#ffe6b8" opacity=".45"/>
          </pattern>
          <radialGradient id="${s}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#8AE0FF" stop-opacity="0.72"/>
            <stop offset="60%" stop-color="#58B8FA" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#58B8FA" stop-opacity="0"/>
          </radialGradient>
        </defs>
      `,f=(V,D)=>`
        <g transform="translate(${V}, ${D})">
          <ellipse id="${o}-it-lava-halo" cx="12" cy="20" rx="22" ry="24" fill="url(#${s})"/>
          <path d="M5,41 L8,31 L16,31 L19,41 Q12,43 5,41 Z" fill="#9AA2AE" stroke="${Z}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M7,31 L9.5,11 L14.5,11 L17,31 Z" fill="#46B6F8" stroke="${Z}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M9,29 L10.5,13 L13.5,13 L14.5,29 Z" fill="#A6E8FF" opacity="0.7"/>
          <circle id="${o}-it-bubble" cx="11" cy="24" r="1.4" fill="#FFFFFF"/>
          <circle cx="13.5" cy="18" r="1.2" fill="#FFFFFF"/>
          <circle cx="11.5" cy="15" r="0.9" fill="#FFFFFF"/>
          <path d="M9.2,11 L10.2,4 L13.8,4 L14.8,11 Z" fill="#B2BAC6" stroke="${Z}" stroke-width="2.2" stroke-linejoin="round"/>
        </g>
      `,d="#332831",i="#ffca9d",$="#ef946d",c="#fff8e7",Q=V=>`url(#${o}-cute-${V})`,P=(V,D,F,A)=>`<linearGradient id="${o}-cute-${V}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${D}" y2="${F}">${A.map((I,O)=>`<stop offset="${O/(A.length-1)}" stop-color="${I}"/>`).join("")}</linearGradient>`,g=(V,D="none",F="none",A=1.55)=>`<path d="${V}" fill="${D}" stroke="${F}" stroke-width="${A}"/>`,h=(V,D=d,F=1.55)=>g(V,"none",D,F),u=(V,D,F,A,I,O="none",X=1.55)=>`<ellipse cx="${V}" cy="${D}" rx="${F}" ry="${A}" fill="${I}" stroke="${O}" stroke-width="${X}"/>`,p="M-26 0 C-27 -21 -13 -26 3 -26 C20 -26 29 -16 29 1 L29 7 Q32 18 22 24 Q12 31 -4 27 Q-22 24 -25 10Z",k=t==="break",C=t==="happy",w=`<defs>
        ${P("face",-18,29,[$,"#ffdbb5",i,i])}
        ${P("fringe",-34,-3,["#3f4146","#222831","#202027"])}
        ${P("iris",-4,5,["#201a23","#432e2a","#875c3f"])}
        <clipPath id="${o}-cute-outline"><path d="${p}"/></clipPath>
        <clipPath id="${o}-cute-eye"><ellipse cx=".5" cy="${k||C?1.35:0}" rx="4.6" ry="${k||C?5.9:5.5}"/></clipPath>
        <clipPath id="${o}-cute-wire"><rect x="-10.3" y="-7.7" width="20.6" height="15.4" rx="6.9"/></clipPath>
      </defs>`,M=(V,D,F)=>`<g transform="translate(${V} ${D})">
        ${h("M-5 -7 Q0 -9 5 -7","#3b3130",1.8)}
        ${n?h("M-4 1 Q0 5 4 1",d,1.8):`
          ${u(.5,k||C?1.35:0,4.6,k||C?5.9:5.5,"#fff4df")}
          <g clip-path="${Q("eye")}">
            <g id="${o}-it-eye-${F}">
              ${u(1.4,0,3.55,4.55,Q("iris"),d,1)}
              ${u(1.7,-.8,2.55,3.3,"#211e26")}
              ${u(.5,-2.4,1.25,1.3,c)}
              ${u(2.8,1.4,.55,.65,c)}
            </g>
          </g>`}
      </g>`,y=(V,D)=>`<g transform="translate(${V} 5.5) scale(${D?.885:1} 1)">
        <rect x="-10.3" y="-7.7" width="20.6" height="15.4" rx="6.9" fill="#a7d0d8" fill-opacity=".15" stroke="#3e4b50" stroke-width="1.6"/>
        <path clip-path="${Q("wire")}" d="M-11 -3 l7 -7 l3 0 l-10 11Z" fill="#fffffc" opacity=".58"/>
      </g>`,m=V=>`
        ${u(27,5,4.7,6.8,i,d,1.5)}
        ${g(p,Q("face"),d,1.8)}
        <g clip-path="${Q("outline")}">
          ${u(-13,13,5.6,2.5,"#fc967b")+u(26,12,4,2,"#fc967b")}
        </g>
        ${h(p,d,1.7)}
        ${u(-24,6,6.4,7.4,i,d,1.5)}
        ${h("M-27 6 Q-26 2 -23 6 L-24 9",$,1.7)}
        ${g("M-23 2 Q-27 -3 -31 2 Q-35 -11 -30 -18 L-34 -17 Q-30 -26 -21 -28 L-24 -30 Q-14 -35 -4 -32 Q-2 -36 7 -33 Q23 -34 29 -20 L33 -17 L29 -16 Q32 -11 27 -6 Q23 -9 22 -15 Q18 -7 3 -6 Q10 -11 10 -16 Q0 -4 -12 -6 L-9 -9 Q-16 -9 -18 3 L-21 6Z",Q("fringe"),d,1.8)}
        ${g("M-26 -18 Q-19 -31 0 -30 Q-17 -27 -26 -18 M-20 -14 Q-11 -25 6 -28 Q-9 -21 -20 -14 M12 -29 Q22 -29 25 -19 Q20 -25 12 -29","#5d5d62")}
        ${h("M-26 -6 Q-27 -12 -18 -19 M-12 -11 Q2 -16 7 -22 M17 -24 Q20 -21 18 -17","#131924",1)}
        ${V||`${M(-5,3,0)+M(19,2.5,1)}
        ${h("M-24 1 L-15 3.5","#3e4b50",2)+h("M4 4.5 q3 -3 6 0","#3e4b50",1.8)}
        ${y(-5,!1)+y(19,!0)}
        ${h("M8 8 L10 11 L7 12","#bf7557",1.2)}
        ${h(C?"M1 17 Q8 23 15 16":"M3 17 Q8 20 13 17","#614235",1.6)}`}
      `;if(t==="follow")return Xt(o,a,n,{head:m,defs:r+w,paint:g,oval:u,line:h,lens:y,ref:Q},l);if(t==="dream")return C2(o,a,n,{head:m,defs:w,paint:g,oval:u,line:h,lens:y,ref:Q});if(t==="party"||t==="ice")return(t==="party"?w2:Xt)(o,a,n,{head:m,defs:w,paint:g,oval:u,line:h,lens:y,ref:Q});if(t==="graduation")return L2(o,a,n,{head:m,defs:w,paint:g,oval:u,line:h,lens:y,ref:Q});const H=(V,D,F)=>`<g transform="translate(${V} ${D})">
        ${g("M-6 -5 L5 -5 Q6 -2 11 -1 Q15 0 13 5 Q10 7 -7 5 L-7 -1Z",F?"#c0b7ad":c,d,1.65)}
        ${g("M-6 -3 L-1 -3 L7 2 L-6 2Z","#275348")}
        ${h("M-6 3 L12 3","#a4866e",1)}
      </g>`,x=(V,D)=>h(V,d,15.2)+h(V,D?"#9a96a0":"#c8ccd2",12),S=`url(#${e})`,z=`<g transform="translate(81 78) rotate(-2.86)">
        ${g("M-12 -14 Q-5 -19 9 -16 Q16 -12 17 5 L18 15 Q11 21 -14 18 Q-19 14 -17 4Z",S,d,1.8)}
        ${g("M2 -16 L8 -16 L13 18 L2 18Z",c,d,1.1)}
        ${h("M-5 -10 L-3 1 M9 -10 L11 0",c,1.2)}
        ${g("M-21 -12 Q-25 -24 -7 -20 Q0 -21 13 -18 L12 -10 Q6 -5 -3 -8 L-16 -6Z",c,d,1.5)}
        ${h("M-18 -12 Q-14 -13 -11 -11","#d8c09c",1.2)}
      </g>`,E=V=>h(V,d,16)+h(V,S,12.8),B=(V,D,F)=>u(V,D,5.85,5.8,F?$:i,d,1.4)+h(`M${V+3} ${D-2} l1 2`,$,1.1),Y=`<g transform="translate(103 80) rotate(13.18)" stroke="none">
        <rect x="-7" y="-11" width="14" height="22" rx="3.3" fill="#635a89" stroke="${d}" stroke-width="1.5"/>
        <rect x="-5" y="-9" width="6" height="6" rx="1.7" fill="#aaa6bb"/>
        ${u(-3.35,-7.2,1.4,1.4,d)+u(-1.2,-5.3,1.3,1.3,d)}
        ${h("M5 -6 L5 0","#c7c3d5",1)}
      </g>`;if(t==="break"||t==="doze"){const V=t==="doze",D=Math.sin(a*Math.PI/2.4);return`
          ${r}${w}
          <ellipse cx="61" cy="117" rx="48" ry="5" fill="${v1()}"/>
          <g id="${o}-rig-ittisak" filter="url(#${o}-f-it)" stroke-linejoin="round" stroke-linecap="round">
            <g id="${o}-it-chair">
              <g transform="translate(4 0)">
              <path d="M69 95 V109 M54 112 L69 108 L95 114 M69 108 L79 116" stroke="${d}" stroke-width="4.2" fill="none"/>
              <g stroke="${d}" stroke-width="1.45" fill="#424652">
                <circle cx="54" cy="112" r="3.2"/><circle cx="79" cy="116" r="3.2"/><circle cx="95" cy="115" r="3.2"/>
              </g>
              </g>
              <path d="M44 88 Q37 58 44 38 C46 31 61 32 79 32 Q100 30 102 42 Q103 66 94 91Z" fill="#343844" stroke="${d}" stroke-width="2.15"/>
              <path d="M98 48 Q98 64 92 78" fill="none" stroke="#505764" stroke-width="1.45"/>
              <path d="M39 86 C33 86 32 95 39 96 Q60 100 92 97 C100 96 101 87 94 86 Z" fill="#393E49" stroke="${d}" stroke-width="1.9"/>
              <rect x="28" y="77" width="12" height="6" rx="3" fill="#393E49" stroke="${d}" stroke-width="1.9"/>
              <path d="M35 83 L39 91" stroke="${d}" stroke-width="4"/>
            </g>
            <g id="${o}-it-feet">
              ${x("M62 88 Q46 87 37 91 L35 111",!0)}
              <g transform="translate(35 111) scale(-1 1)">${H(0,0,!0)}</g>
              ${x("M79 88 Q66 88 61 93 L62 111",!1)}
              <g transform="translate(62 111) scale(-1 1)">${H(0,0,!1)}</g>
            </g>
            <g id="${o}-it-torso">
              <path d="M44 61 Q65 53 85 60 Q89 68 85 88 Q62 91 43 85 Z" fill="url(#${e})" stroke="${d}" stroke-width="2"/>
              <path d="M49 62 H63 L65 87 L48 85Z" fill="#F2ECE0" stroke="${d}" stroke-width="2.2"/>
              <path d="M43 60 Q57 67 78 66 Q89 66 90 58 C89 50 86 49 80 51 Q61 57 47 50 Q39 50 43 60Z" fill="#fff8e7" stroke="${d}" stroke-width="1.8"/>
            </g>
            <path d="M87 82 L85 93" stroke="${d}" stroke-width="4"/>
            <rect x="76" y="82" width="21" height="6.5" rx="3.2" fill="#494F5D" stroke="${d}" stroke-width="1.9"/>
            <g id="${o}-it-shoulder">
              <path d="M49 60 C35 55 23 60 23.5 68 Q23 76 30 77 L38 78 L48 75" fill="url(#${e})" stroke="${d}" stroke-width="1.9"/>
            </g>
            <g id="${o}-it-head"><g transform="translate(56.6 ${V?36+.6*D:35.8}) rotate(${V?7+1.7*D:-12}) scale(-.894 .894)">
              ${m()}</g>
            </g>
            ${V?`<g>
              ${E("M80 68 Q92 83 60 82")+E("M31 68 Q34 81 50 82")+B(60,82,!1)+B(51,82,!1)}
            </g>`:`
            <g id="${o}-it-game">
              <path d="M80 67 Q94 75 84 80.5 Q78 83 65 78.5 L68 70 L78 73" fill="url(#${e})" stroke="${d}" stroke-width="1.9"/>
              <g transform="translate(2 3) rotate(2 51 73) scale(.92 .94)">
                <rect x="29" y="64" width="46" height="19" rx="4.8" fill="#303641"/>
                <path d="M37 64 V83 H34 Q29 83 29 78 V69 Q29 64 34 64 Z" fill="#38C7C0" stroke="${d}" stroke-width="1.9"/>
                <path d="M67 64 V83 H70 Q75 83 75 78 V69 Q75 64 70 64Z" fill="#FF685E" stroke="${d}" stroke-width="1.9"/>
                <rect x="29" y="64" width="46" height="19" rx="4.8" fill="none" stroke="${d}" stroke-width="1.7"/>
                <path d="M41 67 H63" stroke="#666B74" stroke-width="1.5"/>
                <path d="M51 70 Q47 69 47 73.5 Q47 78 51 77Z" fill="none" stroke="#D0D3D2" stroke-width="1.35"/>
                <path d="M53 69.5 Q58 69 58 73.5 Q58 78 53 77.5Z" fill="#D0D3D2"/>
                <circle cx="49.1" cy="72.5" r=".75" fill="#D0D3D2"/><circle cx="55" cy="74.2" r="1" fill="#303641"/>
                <path id="${o}-it-left" d="M29 70 Q25 70 25 75 Q25 81 31 81 Q36 80 34 76 Q34 71 29 70Z" fill="#ffca9d" stroke="${d}" stroke-width="1.45"/>
                <path id="${o}-it-right" d="M75 70 Q79 70 79 75 Q79 81 73 81 Q68 80 70 76 Q70 71 75 70Z" fill="#ffca9d" stroke="${d}" stroke-width="1.45"/>
              </g>
            </g>`}
          </g>
        `}return`
        ${r}${w}
        <ellipse cx="${C?51:62}" cy="117" rx="30" ry="4.3" fill="${v1()}"/>
        <g filter="url(#${o}-f-it)" stroke-linejoin="round" stroke-linecap="round">
          <g transform="${C?"translate(51 2) scale(.947 .947) translate(-81 0)":"translate(63 2) scale(-.947 .947) translate(-81 0)"}">
            ${x("M91 94 L93 104 L93 115",!0)+H(93,115,!0)}
            ${x("M73 94 L72 104 L70 115",!1)+H(70,115,!1)}
            <g id="${o}-it-torso">
              ${C?E("M94 76 L99 86 L96 90")+B(96,93,!0):E("M94 76 L106 87 L109.75 81.75")+B(111,80,!0)}
              ${z}
              ${C?E("M69 76 L65 86 L69 91")+B(70,93,!1):`
                <g id="${o}-it-phone">
                  ${Y}
                  ${E("M69 76 L69 92 L88.5 86.75")}
                  ${B(95,85,!1)}
                  <g transform="translate(109.5 84) rotate(15.47)">${u(0,0,3.4,4.6,i,d,1.1)}</g>
                </g>`}
            </g>
            <g id="${o}-it-head">
              <g transform="translate(84 40) rotate(${C?6:8.5})">${m()}</g>
            </g>
          </g>
          ${C?f(87,72):""}
        </g>
      `}function h2(t){const n=t%7.2,o=(s,r)=>{const f=Math.max(0,Math.min(1,(n-s)/(r-s)));return f*f*(3-2*f)},a=o(.82,1)-o(5.25,5.58),l=o(3.36,3.71)-o(5.95,6.5),e=[1.11,1.43,1.64,1.92,2.25,2.61,2.98].reduce((s,r)=>s+o(r-.115,r)-o(r,r+.135),0);return{vis:a,laugh:l,talk:e,look:o(.26,.88)-o(5.74,6.54),react:o(2.1,2.47)-o(6.26,6.91),double:n>2.09&&n<2.23||n>4.23&&n<4.37,scan:o(2.75,3.3)-o(3.68,4.2),reply:o(4.48,4.74)-o(6.38,6.69),mouth:o(4.6,4.77)-o(4.78,4.96)+.8*o(5.11,5.24)-.8*o(5.48,5.97),bob:l*Math.sin(n*13)}}function d2(t,n,o){const a=h2(n),l="#34272B";return`<g transform="translate(6 48)">${Vt("signature",o,t+"-quip",n,a)}</g>
    <g transform="translate(114 48)">${Jt("signature",!1,t+"-quip",n,a)}</g>
    <g transform="translate(0 ${4-4*a.vis})" opacity="${a.vis}">
      <path d="M18 4 H129 Q143 4 143 18 V28 Q143 42 129 42 H80 L64 49 L67 42 H18 Q4 42 4 28 V18 Q4 4 18 4Z" stroke="${l}" stroke-width="2" stroke-linejoin="round" fill="#FFF1CB"/>
      <g fill="${l}" font-family="Helvetica Neue,Arial,sans-serif" font-weight="700" text-anchor="middle" font-size="12.75">
       <text x="73" y="20">Thermodynamics</text><text x="73" y="34">is boring.</text>
      </g>
    </g>
    <g transform="translate(0 ${5-5*a.reply})" opacity="${a.reply}">
      <path d="M163 14 H227 Q242 14 242 28 Q242 42 227 42 H192 L182 49 L181 42 H163 Q148 42 148 28 Q148 14 163 14Z" stroke="${l}" stroke-width="2" stroke-linejoin="round" fill="#D2EEF9"/>
      <text x="195" y="32.3" font-family="Helvetica Neue,Arial,sans-serif" font-weight="700" text-anchor="middle" font-size="12.4" fill="${l}">I meannn....</text>
    </g>`}function Vt(t,n,o,a=0,l=null){if(t==="banter")return d2(o,a,n);const e=`<defs>${ot(`${o}-f-s`)}</defs>`,s=(d,i)=>{const $="M32,33 C32,40 32.1,47.2 34.2,54.3 C35.8,60.2 39.1,63.2 46.7,68.2 Q50.7,71.2 54.8,71.2 H59.2 Q63.3,71.2 67.3,68.2 C74.9,63.2 78.2,60.2 79.8,54.3 C81.9,47.2 82,40 82,33";let c="";if(d==="grin")c=`
            <path d="M39,37.5 Q45,34.5 51.5,37.2 M62.5,37.2 Q69,34.5 75,37.5" fill="none" stroke="${Z}" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M40,46.8 Q45.5,42 51,46.5 M63,46.5 Q68.5,42 74,46.8" fill="none" stroke="${Z}" stroke-width="3" stroke-linecap="round"/>
            <path d="M39.5,48.8 L41.8,47.8 M74.5,48.8 L72.2,47.8" stroke="#B67B58" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M56.5,45.5 L55.5,52.2 Q57.2,53.8 59.2,52.2" fill="none" stroke="#B87E5C" stroke-width="2.1" stroke-linecap="round"/>
            <path d="M47.5,58.2 Q57,63.5 66.8,58.2" fill="#E89D88" stroke="${Z}" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M50.5,59.4 Q57,61.2 63.8,59.4" fill="none" stroke="#FFFDF9" stroke-width="1.6" stroke-linecap="round"/>
          `;else if(d==="sleep")c=`
            <path d="M40,39 Q45.5,37.5 51,39 M63,39 Q68.5,37.5 74,39" fill="none" stroke="${Z}" stroke-width="3" stroke-linecap="round"/>
            <path d="M40.5,46.8 Q45.5,49.5 50.5,46.8 M63.5,46.8 Q68.5,49.5 73.5,46.8" fill="none" stroke="${Z}" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M56.5,46 L55.8,52.2 Q57.2,53.6 58.8,52.2" fill="none" stroke="#B87E5C" stroke-width="2" stroke-linecap="round"/>
            <path d="M${50.5-3*r.smile} ${58.8-1.68*r.smile} Q57 ${61.2+4.6*r.smile} ${63.5+3*r.smile} ${58.8-1.68*r.smile}" fill="none" stroke="${Z}" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M50 58.2 Q57 60 64 58.2 Q57 64.4 50 58.2Z" opacity="${r.smile}" fill="#FFF6DD"/>
            <g opacity="${r.smile*.45}" fill="#F97968"><ellipse cx="41" cy="53" rx="6" ry="3.1"/><ellipse cx="73" cy="53" rx="6" ry="3.1"/></g>
          `;else{const Q=n?d==="smile"?`<path d="M40 47 Q45 42.5 51 46.5 M63 46.5 Q69 42 74 46" fill="none" stroke="${Z}" stroke-width="2.85"/>`:`<path d="M40.5,46.5 Q45.5,48.2 50.5,46.5 M63.5,46.5 Q68.5,48.2 73.5,46.5" fill="none" stroke="${Z}" stroke-width="2.7" stroke-linecap="round"/>`:`<ellipse cx="45.5" cy="46.6" rx="4.4" ry="3.3" fill="#FFFDF9"/>
               <ellipse cx="68.5" cy="46.6" rx="4.4" ry="3.3" fill="#FFFDF9"/>
               <circle cx="47.2" cy="46.6" r="2.3" fill="${Z}"/>
               <circle cx="70.2" cy="46.6" r="2.3" fill="${Z}"/>
               <circle cx="46.4" cy="45.8" r="0.8" fill="#FFFFFF"/>
               <circle cx="69.4" cy="45.8" r="0.8" fill="#FFFFFF"/>
               <path d="M40.5,44.4 Q45.5,43.2 50.5,44.6 M63.5,44.6 Q68.5,43.2 73.5,44.4" fill="none" stroke="${Z}" stroke-width="2.3" stroke-linecap="round"/>`;c=`
            <path d="M39.5,37.5 Q45.5,35.4 51.5,37.5" fill="none" stroke="${Z}" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M62.5,36.8 Q68.5,33.4 74.5,36.3" fill="none" stroke="${Z}" stroke-width="3.2" stroke-linecap="round"/>
            ${Q}
            <path d="M56.5,45.5 L55.5,52.2 Q57.2,53.8 59.2,52.2" fill="none" stroke="#B87E5C" stroke-width="2.1" stroke-linecap="round"/>
            ${d==="smile"?`
            <path d="M46 58 Q57 61.7 68 56.7 Q58.8 68 46 58Z" fill="#AF5C45" stroke="${Z}" stroke-width="1.9"/>
            <path d="M49 59 Q57 61 65 58.2 Q58 63 49 59" fill="#FFF1D9"/>
            <path d="M44.6 57.9l2 -1.3M67 55.8l2 1.1" stroke="#9F674D" stroke-width="1.35"/>
            `:`<path d="M51,58.8 Q57,59.8 63.2,58.2" fill="none" stroke="${Z}" stroke-width="2.5" stroke-linecap="round"/>`}
          `}return`
          <g transform="translate(0, ${d==="sleep"||d==="beach"?0:-1.9})">
            <ellipse cx="30" cy="47.5" rx="4.8" ry="6.2" fill="#DCA57F" stroke="${Z}" stroke-width="2.8"/>
            <ellipse cx="84" cy="47.5" rx="4.8" ry="6.2" fill="#DCA57F" stroke="${Z}" stroke-width="2.8"/>
            <path d="${$} C82,17 72,11 57,11 C42,11 32,17 32,33 Z" fill="#E6B28C" stroke="${Z}" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M31.5,36.5 C30.4,22 36,13 48,10.5 Q55,8 62,9 C66,8 75,11.4 78.5,16 C82.5,21 83,28 82.5,36.5 L80,36 Q78.7,28 75.7,25.5 Q74.4,22.5 68,22 Q61,22.7 56,22 Q50,21 44,22 L39.5,25 Q35,28 34.3,36 Z" fill="#322722" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M40,19.5 Q47,12.7 61,13.4 M53,17 Q65,14 73.5,18.5" fill="none" stroke="#554137" stroke-width="1.95" stroke-linecap="round"/>
            <path d="${$} L79.7,33 C79.5,47 76.2,54 69.2,57.2 L65,59.3 Q63.4,62.2 57,62.9 Q50.6,62.2 49,59.3 L44.8,57.2 C37.8,54 34.5,47 34.3,33 Z" fill="#795442"/>
            <path d="${$} L80.3,33 C80.3,50 77.4,56.6 70.4,61.3 Q63,68.2 57,67.5 Q51,68.2 43.6,61.3 C36.6,56.6 33.7,50 33.7,33 Z" fill="#553B31"/>
            <path d="${$}" fill="none" stroke="${Z}" stroke-width="3.2"/>
            <path d="M46,59.3 Q50.6,54.4 57,55.4 Q63.4,54.4 68,59.3 L66,60.8 Q64.2,57.6 57,57.8 Q49.8,57.6 48,60.8 Z" fill="#704836"/>
            <path d="M54.7,62.7 Q57,63.3 59.3,62.7 L58.7,64.8 Q57,65.4 55.3,64.8 Z" fill="#53382C"/>
            <ellipse cx="41" cy="53.5" rx="4.2" ry="2.2" fill="#DC8974" opacity="0.4"/>
            <ellipse cx="73" cy="53.5" rx="4.2" ry="2.2" fill="#DC8974" opacity="0.4"/>
            ${i||c}
            ${d==="sleep"?"":`
              <g stroke="#433833" stroke-width="${i?1.52:1.85}" stroke-linejoin="round" fill="#FFF9F1" fill-opacity=".07">
                <path d="M36,43 Q36,40.6 39.9,40.4 H50.5 Q55.7,40.4 55.1,44.4 L54.4,49 Q53.9,54 47.9,54 H43.2 Q37.6,54 36.8,48.6 Z"/>
                <path d="M78,43 Q78,40.6 74.1,40.4 H63.5 Q58.3,40.4 58.9,44.4 L59.6,49 Q60.1,54 66.1,54 H70.8 Q76.4,54 77.2,48.6 Z"/>
                <path d="M55,45.8 Q57,44.3 59,45.8 M32,42.6 L36,44 M78,44 L82,42.6" fill="none"/>
              </g>
              <path d="M38.7,44 L40.7,42.3 M61.3,44 L63.3,42.3" stroke="#FFF6E5" stroke-width="1.2" stroke-linecap="round" opacity=".58"/>
            `}
          </g>
        `};if(t==="stride")return s("smile");const r=t==="break"?u2(a,s("grin")):null;if(t==="break")return`
          ${e}
          <g id="${o}-rig-sardaar" filter="url(#${o}-f-s)" stroke-linejoin="round" stroke-linecap="round">
            <ellipse cx="62" cy="115" rx="58.5" ry="5.8" fill="${v1()}"/>
            <path d="M9 91 Q9.5 89 12 89 H108 L121 113 Q122 117 118 117 H5 Q2 116 3 113Z" fill="#2865CF" stroke="${Z}" stroke-width="2.7"/>
            <path d="M10.4 90.6 H107 L118.7 112 Q119 113 117 113 H5Z" fill="#488DF6"/>
            <path d="M7 112 H117" stroke="#83C2FF" stroke-width="1.7"/>
            <ellipse cx="58" cy="104" rx="51" ry="6.5" fill="#163679" opacity=".38"/>
            <g id="${o}-s-pillow">
              <path d="M5 88 C2 81 7 77 13 78 Q27 76 38 82 Q45 86 44 99 C41 105 30 103 19 104 C14 104 4 105 5 100 Q3 97 5 88Z" fill="#F8EED9" stroke="${Z}" stroke-width="2.8"/>
              <path d="M7 92 Q12 95 17 95 Q26 100 39 96 L41 100 C26 101 10 103 7 100Z" fill="#DACDB8"/>
              <path d="M7 87 Q11 89 12 92 M15 94 Q20 99 27 97 M18 99 L21 98" stroke="#CEBDA7" stroke-width="1.9" fill="none"/>
            </g>
            <g id="${o}-s-legs">
              <path d="M64 85 C75 82 89 88 103 89 L104 99 L76 100 L62 95Z" fill="#393942" stroke="${Z}" stroke-width="2.9"/>
              <path d="M99 90 Q102 85 106 80 Q109 77 113 79 C118 81 114 88 111 94 Q109 100 103 99 L98 98Z" fill="#31333C" stroke="${Z}" stroke-width="2.6"/>
              <path d="M113 81 Q114 83 108 94" fill="none" stroke="#606270" stroke-width="2"/>
              <path d="M66 91 Q74 91 83 94 L99 97 L97 108 Q79 108 65 104 Q60 99 66 91Z" fill="#4A4C57" stroke="${Z}" stroke-width="2.9"/>
              <path d="M75 99 Q81 101 87 101 M93 97 L92 105" stroke="#626572" stroke-width="1.6" fill="none"/>
              <path d="M96 97 Q95 90 99 87 C103 83 109 86 108 93 L106 105 Q105 110 100 110 L94 108 Q92 104 96 97Z" fill="#292A33" stroke="${Z}" stroke-width="2.7"/>
              <path d="M104 88 Q107 88 106 94 L104 105 Q104 107 101 107 Q99 105 100 102 L101 92 Q101.5 88 104 88Z" fill="#515461"/>
              <path d="M103 93 L105 94 M102 97 L104.5 98 M101.2 102 L103.7 103" stroke="#272932" stroke-width="1.45"/>
            </g>
            <g id="${o}-s-upper">
              <path d="M37 74 C47 64 59 63 65 74 Q70 82 62 89 L44 89Z" fill="#C1AC91" stroke="${Z}" stroke-width="2.8"/>
              <path d="M32 88 Q37 76 49 77 Q60 74 72 84 Q73 91 68 105 C58 107 45 105 38 102 Q30 98 32 88Z" fill="#E3D4BF" stroke="${Z}" stroke-width="2.9"/>
              <path d="M65 82 Q68 96 58 100 Q51 103 41 101 L56 104 L67 104 L71 86Z" fill="#CDBAA2"/>
              <path d="M69 83 Q71 95 65 104 L71 105 Q76 95 74 86Z" fill="#C1AC91" stroke="${Z}" stroke-width="2"/>
              <path d="M70.5 90 L72 90.4 M70 94 L71.5 94.5 M69 98 L70.5 98.5" fill="none" stroke="#917B65" stroke-width="1.3"/>
              <path d="M57 73 Q60 74 61 76 M61 82 Q63 83 64 86 M65 94 L63 98" stroke="#BAA58B" stroke-width="1.5" fill="none"/>
              <path d="M29 83 L43 76 Q51 78 49 88 Q47 96 38 98 L31 92Z" fill="#CF946C"/>
              <path d="M31 93 Q45 95 48 80 L53 82 Q51 95 39 99 L33 98" fill="#F8EACF" stroke="#B39A7B" stroke-width="1.35"/>
            </g>
            <g id="${o}-s-head" transform="translate(28.6 74.1) rotate(-60) scale(.727) translate(-57 -40)">
              ${s("sleep")}
            </g>
            <g id="${o}-s-sleeve"><g transform="translate(2.8 1.1)">
              <path d="M32 95 Q38 94 46 96 L56 94 Q60 95 60 99 C58 105 41 107 34 103 Q31 101 32 95Z" fill="#D8C8AE"/>
              <path d="M36 97 Q40 95 46 97" fill="none" stroke="#AF9678" stroke-width="1.6"/>
              <path d="M32 98 C31 109 59 106 60 99" fill="none" stroke="${Z}" stroke-width="2.6"/>
              <path d="M46 85.5 C43 84 39 80 41.7 76.1 Q43 74.3 45 74.9 Q49 71.8 52 76 L55 82 L51 86Z" fill="#E6B28C" stroke="${Z}" stroke-width="2.3"/>
              <path d="M43 79 Q44 77 46 77" fill="none" stroke="#B87855" stroke-width="1.3"/>
              <path d="M53 102 Q59 103 62 97 C64 93 60 85 54 81 L46 87 Q53 94 49 98" fill="#E8D9C3" stroke="${Z}" stroke-width="2.8"/>
              <path d="M51 99 Q56 100 59 94 Q60 99 55.5 100.3Z" fill="#C3AE93"/>
              <path d="M46 86 L54 79.8 Q57 79.8 58.4 85 L50 91 Q47.1 90 46 86Z" fill="#CEB99D" stroke="${Z}" stroke-width="2.1"/>
              <path d="M50.4 86 L51.6 88 M53.4 83.7 L54.7 85.6" stroke="#92795E" stroke-width="1.2"/>
            </g>
            </g>
            ${r.dream}
            <g opacity="${r.zzz}"><g id="${o}-s-zz" transform="translate(36 47)" fill="${O1.desk==="dark"?"#9CCAFF":"#3C74C9"}">
              <path d="M0 -6 H6 L0 1 H6 M10 -15 H14.8 L10 -9.6 H14.8" stroke="currentColor" style="color:${O1.desk==="dark"?"#9CCAFF":"#3C74C9"}" fill="none" stroke-width="2.3"/>
            </g></g>
          </g>
        `;const f=t==="happy";return`
        ${e}
        <ellipse cx="56" cy="117" rx="32" ry="5" fill="${v1()}"/>
        <g filter="url(#${o}-f-s)">
          <g opacity="${t==="centered"?0:1}" transform="translate(81, 69) rotate(6)">
            <rect x="0" y="3" width="17" height="44" rx="5.5" fill="#3B82F6" stroke="${Z}" stroke-width="2.8"/>
            <ellipse cx="8.5" cy="4.5" rx="7.5" ry="3.2" fill="#60A5FA" stroke="${Z}" stroke-width="2.4"/>
            <path d="M5,4.5 Q8.5,6.2 12,4.5" fill="none" stroke="${Z}" stroke-width="1.6"/>
            <rect x="0" y="14" width="17" height="3.8" fill="#2A2E38" stroke="${Z}" stroke-width="1.8"/>
            <rect x="0" y="34" width="17" height="3.8" fill="#2A2E38" stroke="${Z}" stroke-width="1.8"/>
          </g>
          <path d="M39,96 L38,110 L51,110 L54,99 L59,99 L62,110 L75,110 L74,96 Z" fill="#9BBAD4" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M32,110 Q38,106 51,108 L52,115 Q42,117 31,115 Z" fill="#8C8F96" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M32,113.5 L51,113.5" stroke="#F6F3EC" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M61,108 Q74,106 80,110 L81,115 Q70,117 61,115 Z" fill="#F2EFE8" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M62,113.5 L80,113.5" stroke="#6E727C" stroke-width="2.2" stroke-linecap="round"/>
          <g id="${o}-s-torso">
            <path d="M34,70 Q57,64 80,70 L78,97 Q57,100 36,97 Z" fill="#B5B0A6" stroke="${Z}" stroke-width="3.2" stroke-linejoin="round"/>
            <rect x="61" y="75" width="9.5" height="7" rx="1.2" fill="#2E6155" stroke="${Z}" stroke-width="1.4"/>
            <line x1="62.5" y1="79.5" x2="69" y2="79.5" stroke="#F4F1EA" stroke-width="1.8" stroke-linecap="round"/>
            ${f?`
              <path d="M36,73 Q24,84 35,91 L49,89" fill="#9E9A92" stroke="${Z}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M78,73 Q90,84 79,91 L65,89" fill="#9E9A92" stroke="${Z}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>
              <line x1="44" y1="84" x2="44" y2="92" stroke="#5393B8" stroke-width="3.2" stroke-linecap="round"/>
              <line x1="69" y1="84" x2="69" y2="92" stroke="#2D2B30" stroke-width="3.2" stroke-linecap="round"/>
              <ellipse cx="57" cy="87.5" rx="10.5" ry="7.2" fill="#E6B28C" stroke="${Z}" stroke-width="2.8"/>
              <path d="M52,85 L58,90 M56,84 L62,89 M50,88 L55,91" stroke="${Z}" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
            `:`
              <path d="M36,73 Q24,84 36,92 L50,88" fill="#9E9A92" stroke="${Z}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M78,73 Q90,84 78,92 L64,88" fill="#9E9A92" stroke="${Z}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>
              <line x1="68" y1="84" x2="69" y2="91" stroke="#2B2C32" stroke-width="3.2" stroke-linecap="round"/>
              <path d="M57,74 C53,78 51,85 53,90 L57,91 L61,90 C63,85 61,78 57,74 Z" fill="#E6B28C" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
              <line x1="57" y1="75" x2="57" y2="90.5" stroke="${Z}" stroke-width="2.1" stroke-linecap="round"/>
            `}
          </g>
          <g id="${o}-s-head">${l?`<g transform="translate(0 ${1.18*l.bob}) rotate(${7*l.look-6*l.laugh} 57 68)">${s(l.laugh>.4?"grin":"sideeye")}
             <ellipse cx="57" cy="57.5" rx="5.35" ry="${3*l.talk}" fill="#462529"/>
             <ellipse cx="57" cy="58.6" rx="3.4" ry="${1.2*l.talk}" fill="#F6A78D"/></g>`:s(f?"grin":"sideeye")}</g>
        </g>
      `}function ht(t,n=!1,o=0,a=0){const l="M30 34 C30 45 30 53 35 60 Q40 67 49 71 Q56 74.3 63 71 Q73 67 77.5 60 C82 54 82 44 82 34",e=(f,d,i=1.2)=>`<path d="${f}" stroke="${d}" stroke-width="${i}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,s=(f,d,i)=>`<g transform="translate(${f} ${d}) scale(${i} 1)">
        ${t?e("M-5 .3 Q0 3 5 .3","#322023",2.25):`
          <path d="M-5.8 .3 Q-.6 -6.2 5.9 .3 Q1.6 5.4 -5.8 .3Z" fill="#FFEDD5"/>
          <ellipse cx="${(o-.38)*i}" cy="${a-.45}" rx="3.22" ry="3.46" fill="#47302C"/>
          <ellipse cx="${(o-.4)*i}" cy="${a-.83}" rx="2.27" ry="2.59" fill="#1E1B21"/>
          ${e("M-5.9 .2 Q-.5 -6.45 5.8 -.3","#2B2022",1.8)}
          <circle cx="${(o-1.55)*i}" cy="${a-1.43}" r=".99" fill="#FFF8EF"/>
          ${e("M-3 3.9 Q-.6 4.8 2.5 4.1","#C98A61",.84)}
        `}
      </g>`,r=`
        <path d="M30 42 C24.5 32 26.4 19 34 13 Q44.5 3.4 61 7 Q66.6 6.2 72.5 10 C84 12.6 88 29 82 42 L79.3 39 Q78.1 26.7 69.3 22 Q64 20.5 56.8 25.8 C48 31.2 40.8 29 34.1 35 L32 42Z" fill="#242127" stroke="#201C21" stroke-width="2.5"/>
        <path d="M30 31 C31 18.3 45 9 61.7 10.1 Q49 12.5 43.5 18.3 Q50 14.6 60.7 15 Q53.7 16 47 21.1 L50.9 20.4 Q35.7 24.7 30 31 M69 12 Q79.4 15.6 81 26.6 Q76.6 19.6 70.8 18Z" fill="#403E43"/>
        ${e("M34 28 C44 19 57 22 65 14.4 M40.3 30 Q49.8 30 61 22.2 M70 19 Q77 20 79 28","#181820",1.4)}
        ${e("M37 19 Q44 12.8 53 11.5","#555158",1.22)}
      `;return`<g stroke-linecap="round" stroke-linejoin="round">
        <ellipse cx="28.5" cy="45.2" rx="4.6" ry="6.4" fill="#D59670" stroke="${Z}" stroke-width="2.4"/>
        <ellipse cx="83.5" cy="45.2" rx="4.6" ry="6.4" fill="#D59670" stroke="${Z}" stroke-width="2.4"/>
        <path d="${l} C82 15 70 11 56 11 Q30 11 30 34 Z" fill="#E7B58F" stroke="${Z}" stroke-width="2.8"/>
        <path d="M32 34 Q36 47 40 53 L34 51Z M80 34 Q78 44 74 51 L79 50Z" fill="#D99B76"/>
        <path d="${l} L79.9 35 Q79.4 49 70.7 54 C64 56 65.5 63.9 56 64 Q48 64 44 56 Q34.7 54 32.3 35Z" fill="#453433"/>
        <path d="${l} L80.5 35 C81 52 72.6 60 64.3 63.9 L65.9 61.8 Q61.7 65 56 65.6 Q52 65.7 46.5 62 L48.1 64 C40 61.9 32 55 31.4 35Z" fill="#272329"/>
        ${e(l,"#251F22",2.5)}
        <ellipse cx="39.1" cy="${50.5}" rx="${4.4}" ry="2.27" fill="#E7836B" opacity="${.27}"/>
        <ellipse cx="72.9" cy="${50.5}" rx="${4.4}" ry="2.27" fill="#E7836B" opacity="${.27}"/>
        ${r}
        <path d="M35.6 38.5 C39 34.1 45.5 34.3 50 36.8 Q51.2 37.8 49.5 39 Q40.8 36.1 35.6 38.5 M61.2 34.8 C66 31.7 72.5 30.5 76.4 35.8 Q70.4 32.7 62.2 37 Q60.6 37 61.2 34.8Z" fill="#241D20" stroke="#241D20" stroke-width="1.12"/>
        ${s(43.5,44.8,1)+s(68.5,43.9,-1)}
        ${e("M54.8 46.3 L53 49 Q55.6 51.4 59 49.4","#B97855",1.53)}
        <path d="M40.5 58.8 C41.1 54 48 50.6 55.9 52 Q66.8 50.5 71.7 58.1 L68.6 59.3 C66.4 55 61 54 56 54.9 Q46.4 53.9 43 59.7Z" fill="#2C2325"/>
                  ${e(n?"M47.5 57.4 Q56.3 58.6 64.7 57.1":"M46.5 57.5 Q56.3 59.65 65.4 55.9","#653434",1.72)}
          ${e(n?"M52 60 Q56 60.6 60 59.9":"M51.8 60.1 Q55.7 60.95 59.7 59.45","#D4816E",1.31)}
        <path d="M52.5 62 Q56 62.7 59.5 61.7 L58.2 65.4 Q55.7 66.7 54 65.5Z" fill="#2D2223"/>
      </g>`}function M2(t,n,o){const l=`
        <path d="M38,96 L37,110 L51,110 L54,99 L58,99 L61,110 L75,110 L74,96 Z" fill="#6B7075" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M31,110 Q37,106 51,108 L52,115 Q41,117 30,115 Z" fill="#5D624E" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M31,113.5 L51,113.5" stroke="#2D302A" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M60,108 Q74,106 81,110 L82,115 Q71,117 60,115 Z" fill="#5D624E" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M61,113.5 L81,113.5" stroke="#2D302A" stroke-width="2.4" stroke-linecap="round"/>
      `;let e="",s="";e=`
          <path d="M26,71 Q26,59 38,60 Q56,64 74,60 Q86,59 86,71 Q85,78 78,78 L34,78 Q27,78 26,71 Z" fill="#6E3527" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
        `,s=`
          <path d="M30,70 Q56,64 82,70 L80,98 Q56,101 32,98 Z" fill="#A5533A" stroke="${Z}" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M65,70 L80,71 L79,97 Q66,99 58,98 Q66,87 65,70 Z" fill="#7D3B2B" opacity="0.5"/>
          <path d="M43 68 Q53 75 69 68 L64 77 L56 81 L49 77Z" fill="#DDDAD3" stroke="#763D2E" stroke-width="1.2" stroke-linejoin="round"/>
          <path d="M37 69 L47 74 L43 66Z M75 69 L65 74 L69 66Z" fill="#C17150" stroke="#653228" stroke-width="1.64" stroke-linejoin="round"/>
          <line x1="56" y1="79" x2="56" y2="98" stroke="#612B1E" stroke-width="2.0" stroke-linecap="round"/>
          <rect x="54.8" y="80" width="2.4" height="4" rx="0.9" fill="#3B3D44"/>
          <path d="M37,69 Q35,80 36,89 M75,69 Q77,80 76,89" fill="none" stroke="#22252D" stroke-width="5.2" stroke-linecap="round"/>
          <path d="M37,69 Q35,80 36,89 M75,69 Q77,80 76,89" fill="none" stroke="#454A59" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="2 4.5"/>
          <path d="M31 72 Q23 76 25 93 L35.6 93" fill="#A5533A" stroke="${Z}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>
          <g stroke-linecap="round" stroke-linejoin="round">
            <!-- Upper arm drops from the pack strap, then the forearm overlaps the bend. -->
            <path d="M78 71 Q84 71 87 78 L94.8 79 Q95 87 87 88.5 Q80 89.3 76 81" fill="#A5533A" stroke="${Z}" stroke-width="2.65"/>
            <path d="M78 81 Q84 88 93.4 81 Q92 87 86 87.3 Q81 87 78 81Z" fill="#823C2A"/>
            <path d="M81 82 Q80 79 83 77 L93.7 78" fill="#B25B3D" stroke="${Z}" stroke-width="1.9"/>
            <g transform="rotate(${1*Math.sin(o*Math.PI/1.8)} 87 85)">
              <g transform="translate(88.45 77.5) rotate(${4+1.1*Math.sin(o*Math.PI/1.8)}) scale(.785 .785) translate(-95 -70)">
            <path d="M91.4 70 L91.7 67 Q86.5 64 87.5 60 Q87.8 57.8 90.6 57.6 Q90.3 55 93.2 54.9 L91 45.5 C90 41 95 40.7 96 44 L98.6 53.8 L103.8 45 C105.5 41.7 110.3 43.2 108.6 47.1 L103.8 57 Q107.9 59.3 103.6 64.7 Q102.2 67 99.5 68 L98.9 71Z" fill="#EEB98F" stroke="${Z}" stroke-width="2.55"/>
            <path d="M90 64 Q94 67 96 66.2 Q101.4 65.8 104 61.6 Q103 65.2 99 67.6 L98 70 L92 69 L92.4 66.5Z" fill="#CF8F68"/>
            <path d="M93.4 54.8 Q96.1 55 96.4 59.2 Q96.6 62 94 61.8 L92.2 59 M90.4 57.8 Q91.5 57.6 92 59 L93.3 61.3 Q93.9 64 90.4 63" fill="none" stroke="#743F34" stroke-width="1.48"/>
            <path d="M103.7 57.1 Q101.3 55.4 97 57.2 Q94.6 58.3 96.7 60 Q98 61.2 100.6 60 L99 62" fill="#F4C297" stroke="#743F34" stroke-width="1.48"/>
            <path d="M89 65 L103 68.5 L101 75 L87.5 72Z" fill="#803E2E" stroke="${Z}" stroke-width="2.5"/>
            <path d="M93 68.4 L92.4 70 M96.3 69.2 L95.7 71 M99 70 L98.6 72" stroke="#CE7754" stroke-width="1.1"/>
          </g>
            </g>
          </g>
          <circle cx="30.5" cy="95" r="4.1" fill="#E5AD84" stroke="${Z}" stroke-width="2.5"/>

        `;const r=ht(t,!1);return`
        <defs>${ot(`${n}-f-hu`)}</defs>
        <g transform="translate(8 0)">
          <ellipse cx="56" cy="117" rx="31" ry="4.9" fill="${v1()}"/>
          <g filter="url(#${n}-f-hu)">
            ${l}
            <g id="${n}-hu-torso">${e}${s}</g>
            <g id="${n}-hu-head">${r}</g>
          </g>
        </g>
      `}function Jt(t,n,o,a=0,l=null){if(t==="dream")return B2(o,a,n);if(t==="happy")return M2(n,o,a);const e=t==="break",s=`
        <path d="M38,96 L37,110 L51,110 L54,99 L58,99 L61,110 L75,110 L74,96 Z" fill="#2A2C33" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M31,110 Q37,106 51,108 L52,115 Q41,117 30,115 Z" fill="#595D4E" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M31,113.5 L51,113.5" stroke="#2D302A" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M60,108 Q74,106 81,110 L82,115 Q71,117 60,115 Z" fill="#595D4E" stroke="${Z}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M61,113.5 L81,113.5" stroke="#2D302A" stroke-width="2.4" stroke-linecap="round"/>
      `,r=`
        <rect x="25.8" y="64" width="60.4" height="34" rx="11.3" fill="#393F50" stroke="${Z}" stroke-width="2.7"/>
        <path d="M29 76 H83" stroke="#758498" stroke-width="1.6"/>
      `,f=`<g stroke-linejoin="round" stroke-linecap="round">
        <path d="M32.5 72 Q35 66 46 65 L65 65 Q77 65 79 73 L77 98 Q56 102 35 98Z" fill="#242831" stroke="${Z}" stroke-width="2.8"/>
        <path d="M48 68 H65 L56 79Z" fill="#EEE5D6"/>
        <path d="M44 65 L56 79 L48 76 L44 79 L41 68Z M68 65 L56 79 L64 76 L68 79 L71 68Z" fill="#383E47" stroke="#151B24" stroke-width="1.5"/>
        <path d="M56 79 V98" stroke="#141A22" stroke-width="1.4"/>
        <circle cx="58.4" cy="93.2" r="1.16" fill="#767B83"/>
        <path d="M34 72 Q24 80 30 88 L38 85 M78 72 Q88 80 82 88 L74 85" fill="none" stroke="#1E2027" stroke-width="12.6"/>
        <path d="M34 72 Q24 80 30 88 L38 85 M78 72 Q88 80 82 88 L74 85" fill="none" stroke="#303640" stroke-width="7.7"/>
        <path d="M40 69 L38 96 M72 69 L74 96" stroke="#141820" stroke-width="8.5"/>
        <path d="M40 69 L38 96 M72 69 L74 96" stroke="#50596B" stroke-width="5.1"/>
        <path d="M40 72 L39.4 78 M72 72 L72.6 78" stroke="#848DA0" stroke-width="1.38"/>
        <path d="M39 85 H73" stroke="#111820" stroke-width="4.8"/>
        <rect x="51.6" y="82.7" width="8.8" height="5.2" rx="1.5" fill="#697281" stroke="${Z}" stroke-width="1.65"/>
        <circle cx="39" cy="83.4" r="4.8" fill="#E5AD84" stroke="${Z}" stroke-width="2.2"/>
        <circle cx="73" cy="83.4" r="4.8" fill="#E5AD84" stroke="${Z}" stroke-width="2.2"/>
        <path d="M41 82.6 L42 84 M71 82.6 L70 84" stroke="#C07F60" stroke-width="1.23"/>
      </g>`,d=l?`<g transform="translate(${-1.4*l.scan} ${3.85*l.scan}) rotate(${8*l.react-14*l.scan-2.7*l.reply} 56 68)">${ht(n||l.double,l.react>.35,(-2.54+.8*l.scan)*l.react,2.36*l.scan-.55*l.react)}<ellipse cx="56" cy="58.4" rx="6.5" ry="${l.mouth*3.26}" fill="#522C2F"/><ellipse cx="56" cy="60" rx="3.68" ry="${l.mouth*1.22}" fill="#F3AA8B"/></g>`:ht(n);return e?`
          <defs>
            ${ot(`${o}-f-hu`)}
            <clipPath id="${o}-bus-stage-clip">
              <rect x="0" y="0" width="128" height="124" rx="4"/>
            </clipPath>
            <clipPath id="${o}-entry-clip"><rect x="48" y="28" width="33" height="48.9"/></clipPath>
            <clipPath id="${o}-upper-glass"><rect x="29" y="8" width="17" height="15"/></clipPath>
            <clipPath id="${o}-platform"><rect x="0" y="0" width="95" height="124"/></clipPath>
          </defs>
          <g clip-path="url(#${o}-bus-stage-clip)" filter="url(#${o}-f-hu)">
            <g transform="translate(2, 56)">
              <line x1="7" y1="14" x2="7" y2="60" stroke="${Z}" stroke-width="2.6" stroke-linecap="round"/>
              <rect x="0" y="0" width="14" height="17" rx="3" fill="#F4F2EC" stroke="${Z}" stroke-width="2.2"/>
              <rect x="2" y="2" width="10" height="7" rx="1.5" fill="#2E6D3D"/>
              <text x="7" y="7.5" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="5.5" font-weight="800" fill="#FFFFFF">GO</text>
              <text x="7" y="14.5" text-anchor="middle" font-family="ui-monospace, monospace" font-size="5.2" font-weight="700" fill="${Z}">17</text>
            </g>

            <g id="${o}-go-bus" transform="translate(18, 38)">
              <ellipse cx="52" cy="77.5" rx="48" ry="4.5" fill="${v1()}"/>
              <path d="M8,6 C8,1 14,0 24,0 L88,0 C98,0 102,4 103,14 L104,64 C104,69 100,72 94,72 L10,72 C5,72 3,69 3,64 L5,14 C5,9 6,7 8,6 Z" fill="#F4F2EC" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
              <path d="M4,46 L103,46 L103,64 C103,69 99,71 94,71 L10,71 C6,71 4,68 4,64 Z" fill="#2E6D3D"/>
              <path d="M4,50 Q42,46 68,26 L77,26 Q52,50 4,56 Z" fill="#6DB643"/>
              <path d="M4,44 Q38,40 63,24 L68,26 Q42,46 4,50 Z" fill="#2E6D3D"/>
              <rect x="9" y="7" width="56" height="17" rx="3" fill="#28303D" stroke="${Z}" stroke-width="2.2"/>
              <line x1="28" y1="7" x2="28" y2="24" stroke="${Z}" stroke-width="1.8"/>
              <line x1="47" y1="7" x2="47" y2="24" stroke="${Z}" stroke-width="1.8"/>
              <g clip-path="url(#${o}-upper-glass)">
                <g id="${o}-bus-rider" transform="translate(38 31)">
                  <g transform="scale(.223 .193) translate(-56 -39)">${f}${d}</g>
                </g>
              </g>
              <path d="M13,10 L18,21 M52,10 L56,19" stroke="#9DB4D4" stroke-width="1.4" stroke-linecap="round" opacity="0.32"/>
              <path d="M70,6 L96,6 C99,6 101,9 101,14 L101,20 L70,20 Z" fill="#262E3B" stroke="${Z}" stroke-width="2.2"/>
              <rect x="71" y="21.5" width="30" height="8.5" rx="1.5" fill="#181A20" stroke="${Z}" stroke-width="1.6"/>
              <text id="${o}-bus-led" x="86.5" y="27.3" text-anchor="middle" font-family="ui-monospace, monospace" font-size="4.85" font-weight="800" fill="#FF6B3D">17 GUELPH</text>
              <path d="M84,32 L101,32 L102,52 L84,52 Z" fill="#323D4E" stroke="${Z}" stroke-width="2"/>
              <path d="M88,35 L95,48" stroke="#A6C2E2" stroke-width="1.5" stroke-linecap="round" opacity="0.35"/>
              <path d="M97,54 L107,54 L107,66 L96,66" fill="none" stroke="#6E7580" stroke-width="1.8" stroke-linejoin="round"/>
              <line x1="102" y1="53" x2="102" y2="66" stroke="#D9C53B" stroke-width="2" stroke-linecap="round"/>
              <circle cx="99" cy="60" r="2.3" fill="#FFE082" stroke="${Z}" stroke-width="1.2"/>
              <rect x="10" y="34" width="32" height="14" rx="2.5" fill="#2A313E" stroke="${Z}" stroke-width="2"/>
              <line x1="26" y1="34" x2="26" y2="48" stroke="${Z}" stroke-width="1.6"/>
              <path d="M5 60 H42" stroke="#6DB643" stroke-width="2"/>
              <path d="M4 53 H9 V58 H4" fill="#FE8059"/>
              <path d="M8,6 C8,1 14,0 24,0 L88,0 C98,0 102,4 103,14 L104,64 C104,69 100,72 94,72 L10,72 C5,72 3,69 3,64 L5,14 C5,9 6,7 8,6 Z" fill="none" stroke="${Z}" stroke-width="3" stroke-linejoin="round"/>
              <rect x="47" y="27" width="35" height="46" rx="2" fill="#263743" stroke="${Z}" stroke-width="2"/>
              <g clip-path="url(#${o}-entry-clip)">
                <rect x="48" y="28" width="33" height="46" fill="#E6D6AD"/>
                <path d="M51 62 V36 Q51 32 56 32 H78" stroke="#A98C58" fill="none" stroke-width="2.2"/>
                <g id="${o}-stair" transform="translate(0 -4)">
                  <path d="M48.8 75.8 V74.56 H58 V69.3 H68 V64.04 H80.1 V74 Q80.1 76 78 76 H50Z" fill="#354153" stroke="${Z}" stroke-width="1.7"/>
                  <path d="M49 74.56 H58 M58 69.3 H68 M68 64.04 H81" stroke="#FFCE54" stroke-width="1.9"/>
                </g>
                <g id="${o}-door-l">
                  <rect x="48" y="28" width="16.5" height="44" rx="1.2" fill="#2B3442" stroke="${Z}" stroke-width="2"/>
                  <path d="M51 33 V58 H61 V33Z" fill="#526578"/>
                  <path d="M52 36 L60 47" stroke="#99ADBC" stroke-width="1.5" opacity=".65"/>
                </g>
                <g id="${o}-door-r">
                  <rect x="64.5" y="28" width="16.5" height="44" rx="1.2" fill="#2B3442" stroke="${Z}" stroke-width="2"/>
                  <path d="M68 33 V58 H78 V33Z" fill="#526578"/>
                  <path d="M69 36 L77 47" stroke="#99ADBC" stroke-width="1.5" opacity=".65"/>
                </g>
              </g>
              <path d="M82 30 V68" fill="none" stroke="${Z}" stroke-width="2.4"/>
              <g>
                <circle cx="20" cy="72" r="6.8" fill="#252830" stroke="${Z}" stroke-width="2.5"/>
                <circle cx="20" cy="72" r="2.6" fill="#B8BFC9"/>
                <circle cx="34" cy="72" r="6.8" fill="#252830" stroke="${Z}" stroke-width="2.5"/>
                <circle cx="34" cy="72" r="2.6" fill="#B8BFC9"/>
                <circle cx="88" cy="72" r="6.8" fill="#252830" stroke="${Z}" stroke-width="2.5"/>
                <circle cx="88" cy="72" r="2.6" fill="#B8BFC9"/>
              </g>
            </g>

            <ellipse id="${o}-foot-shadow" cx="0" cy="118" rx="13" ry="2.6" fill="${v1()}"/>
            <!-- The passenger walks in front of the bus, then behind the right jamb. -->
            <g id="${o}-bus-husam" clip-path="url(#${o}-platform)">
              ${[0,1].map(i=>`
                <g stroke-linecap="round" stroke-linejoin="round" fill="none">
                  <path id="${o}-leg-edge-${i}" stroke="${Z}" stroke-width="5.7"/>
                  <path id="${o}-leg-${i}" stroke="${i?"#414652":"#313644"}" stroke-width="3.3"/>
                  <g id="${o}-step-${i}">
                    <path d="M-3.85 -.7 L-3.6 -3.3 Q-2 -5 .8 -4.1 L3.5 -3 Q4.8 -2.6 4.6 -.7Z" fill="#7C816F" stroke="${Z}" stroke-width="1.6"/>
                    <path d="M-3 -1.3 H3.8" stroke="#EFE6D2" stroke-width=".86"/>
                  </g>
                </g>`).join("")}
              <g id="${o}-walk-core">
                <rect x="-5" y="-2.6" width="10" height="4.8" fill="#373A46" stroke="${Z}" rx="2.1" stroke-width="1.15"/>
                <g transform="scale(.32) translate(-56 -97)" stroke="${Z}" stroke-linecap="round" stroke-linejoin="round">
                  <g id="${o}-wait" stroke="none">${r}${f}${d}</g>
                  <g id="${o}-travel" visibility="hidden">
                    <g id="${o}-body-angle">
                      <g id="${o}-far-arm">
                        <path d="M68 73 L76 83 L85 83" stroke-width="12.8" fill="none"/>
                        <path d="M68 73 L76 83 L85 83" stroke="#303640" stroke-width="7" fill="none"/>
                        <circle cx="85" cy="83" r="4.65" fill="#E5AD84" stroke-width="2.3"/>
                        <path d="M63 67 Q74 67 76 77 L65 80Z" fill="#303640" stroke-width="3"/>
                      </g>
                      <path d="M46 64 C55 61 69 63 73 74 Q76 84 74 97 Q59 101 40 97 L41 76Z" fill="#242831" stroke-width="3.2"/>
                      <path d="M47 69 L58 72 L59 97 L44 96Z" fill="#303641" stroke="none"/>
                      <path d="M58 65 Q69 66 69 77 L73 94" fill="none" stroke="#50596B" stroke-width="5.4"/>
                      <path d="M68 79 L73 79" fill="none" stroke-width="2.3"/>
                      <g id="${o}-near-arm">
                        <path d="M57 74 L55 84 L63 90" stroke-width="14" fill="none"/>
                        <path d="M57 74 L55 84 L63 90" stroke="#303640" stroke-width="8" fill="none"/>
                        <path d="M49 80 Q47 68 57 68 Q64 68 64 80Z" fill="#343A46" stroke-width="3"/>
                        <circle cx="63" cy="90" r="5.4" fill="#E5B28C" stroke-width="2.3"/>
                      </g>
                      <g id="${o}-pack">
                        <path d="M35 67 Q33 58 43 61 L45 67" fill="none" stroke-width="4"/>
                        <path d="M27 70 Q27 63 37 63 L43 63 Q52 64 52 73 L51 94 Q50 99 43 99 L31 98 Q24 97 25 91Z" fill="#3C4454" stroke-width="3.6"/>
                        <path d="M29 74 Q38 71 47 75" fill="none" stroke="#77849C" stroke-width="2.6"/>
                        <rect x="25" y="81" width="19" height="13" rx="4" fill="#515C6F" stroke-width="2.5"/>
                        <path d="M30 85 L38 85" stroke="#DBD4BE" stroke-width="1.7"/>
                      </g>
                    </g>
                    <g id="${o}-three">
                      <path d="M33 37 C32 21 43 12 59 11 C78 10 88 22 87 41 L87 51 Q84 67 68 70 Q49 72 37 58Z" stroke-width="3.3" fill="#E5B28C"/>
                      <path d="M35 41 Q48 51 54 55 Q63 51 73 53 Q79 55 83 51 L87 46 Q89 64 73 70 C58 75 38 63 35 50Z" fill="#29242A" stroke-width="2.6"/>
                      <path d="M57 57 Q67 61 78 56" fill="none" stroke="#D28A6A" stroke-width="2.25"/>
                      <path d="M47 38 Q54 33 61 37 M73 34 Q79 30 83 34" fill="none" stroke-width="3.4"/>
                      <path d="M68 49 Q71 52 74 49" fill="none" stroke="#B67954" stroke-width="2"/>
                      ${n?'<path d="M51 46 Q55 48 59 46 M75 46 H82" stroke-width="2.6" fill="none"/>':'<g fill="#2E2320" stroke="none"><circle cx="57" cy="45" r="3.2"/><ellipse cx="79.5" cy="44.6" rx="2.6" ry="3.1"/></g>'}
                      <path d="M32 46 C21 21 37 8 54 9 Q62 6 70 10 C84 10 94 22 87 36 Q83 24 76 23 Q65 30 51 31 L43 35 L40 47Z" fill="#262225" stroke-width="3.3"/>
                      <path d="M36 29 Q43 16 67 13 Q58 22 36 29Z" stroke="none" fill="#413F45"/>
                      <ellipse cx="34.5" cy="47" rx="5.2" ry="6.3" fill="#DAA17C" stroke-width="2.6"/>
                    </g>
                    <g id="${o}-profile">
                      <path d="M40 34 C41 17 67 14 78 23 Q84 29 83 41 L88.6 48 Q90 50 84 51 Q85 68 71 69 Q44 69 39 51 Z" fill="#E5B28C" stroke-width="3.2"/>
                      <path d="M40 46 L53 40 Q59 55 72 54 Q77 51 84 53 Q86 69 71 70 Q46 68 40 54Z" fill="#29242A" stroke-width="2.6"/>
                      <path d="M72 58 Q77 60 82 57" stroke="#DD9D7E" stroke-width="2.3" fill="none"/>
                      <path d="M68 38 Q74 34 80 37" stroke-width="3.7" fill="none"/>
                      ${n?'<path d="M71 46 Q75 48 79 45" stroke-width="2.8" fill="none"/>':'<ellipse cx="76" cy="45" rx="3.2" ry="3.7" fill="#2E2320" stroke="none"/><circle cx="77" cy="44" r="1" fill="#FFF8DE" stroke="none"/>'}
                      <path d="M33 56 Q26 45 29 29 Q32 12 48 10 Q57 6 65 10 Q81 9 87 21 L84 32 Q80 31 78 24 C73 29 63 31 57 32 Q53 34 53 46 L45 46 L41 59Z" fill="#262225" stroke-width="3.5"/>
                      <path d="M35 30 Q44 12 71 14 Q63 17 54 23 Q57 19 57 18 Q44 26 35 30Z" fill="#444047" stroke="none"/>
                      <ellipse cx="47.5" cy="46.3" rx="6" ry="7.1" fill="#DFA87F" stroke-width="2.8"/>
                    </g>
                    <g id="${o}-rear">
                      
                      <path d="M31 40 Q34 17 62 16 Q83 15 82 42 L86 49 L82 51 Q82 67 68 68 L43 62Z" fill="#DAA07B" stroke-width="3.1"/>
                      <path d="M57 41 L66 44 Q71 57 82 52 Q81 69 68 68 L50 64Z" fill="#322623" stroke-width="2.5"/>
                      <path d="M35 59 Q26 48 28 31 C30 16 42 8 56 9 Q76 7 84 20 L82 32 L76 27 L71 37 L68 51 L61 56 L60 62 Q47 67 35 59Z" fill="#272327" stroke-width="3.3"/>
                      <path d="M35 28 Q41 13 70 15 Q61 17 50 24 L55 19Z" fill="#423E45" stroke="none"/>
                      <ellipse cx="63.7" cy="47" rx="5.2" ry="6.6" fill="#E0A780" stroke-width="2.8"/>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        `:`
        <defs>${ot(`${o}-f-hu`)}</defs>
        <g transform="translate(8, 0)">
          <ellipse cx="56" cy="117" rx="30" ry="5" fill="${v1()}"/>
          <g filter="url(#${o}-f-hu)">
            ${r}
            ${s}
            <g id="${o}-hu-torso">${f}</g>
            <g id="${o}-hu-head">${d}</g>
          </g>
        </g>
      `}function Q2(t,n,o){const a=document.getElementById(`${t}-h-head`),l=document.getElementById(`${t}-h-torso`),e=document.getElementById(`${t}-h-guard`),s=document.getElementById(`${t}-h-fist-l`),r=document.getElementById(`${t}-h-fist-r`);if(a&&l){const w=n.houfu!=="happy",M=w?Math.sin(o*3.1)*1.3:Math.sin(o*1.6)*.8,y=w?Math.sin(o*1.55)*1.6:Math.sin(o*2.3)*2.1;l.setAttribute("transform",`translate(0, ${M.toFixed(2)})`),a.setAttribute("transform",`translate(0, ${(M*1.15).toFixed(2)}) rotate(${y.toFixed(2)} 56 68)`),w&&e&&(e.setAttribute("transform",`translate(0, ${M.toFixed(2)})`),s&&r&&(s.setAttribute("transform",`rotate(${(Math.sin(o*3.1+.6)*3.1).toFixed(2)} 31 84) translate(0, ${(.56*Math.sin(o*3.1+.6)).toFixed(2)})`),r.setAttribute("transform",`rotate(${(Math.sin(o*3.1+2.2)*2.8).toFixed(2)} 81 81) translate(0, ${(.56*Math.sin(o*3.1+2.2)).toFixed(2)})`)))}const f=document.getElementById(`${t}-it-head`),d=document.getElementById(`${t}-it-torso`),i=document.getElementById(`${t}-it-lava-halo`),$=document.getElementById(`${t}-it-game`);if(d&&f){const w=Math.sin(o*1.45),M=(z,E)=>document.getElementById(`${t}-it-${z}`)?.setAttribute("transform",E),y=n.ittisak==="happy",m=z=>.5-.5*Math.cos(2*Math.PI*Math.max(0,Math.min(1,z))),H=m((o+2.2)%7.3/4.4),x=$?-.5+.56*Math.sin(o*2.41):y?1.12:-.44*H,S=$?3.18+.24*Math.sin(o*2.4):y?2.95+.4*w:2.14-2.97*H;for(const z of[0,1])M("eye-"+z,`translate(${x} ${S})`);if(n.ittisak!=="break"){const z=y?2.1*w:-3.85*H+1.1*Math.sin(o*1.36);d.setAttribute("transform",`translate(0 ${w*-.75})`),f.setAttribute("transform",`translate(0 ${w*-.84}) rotate(${z} 81 65)`);const E=.92*m(o%2.55/.48)+.55*m((o%2.55-.58)/.42);M("phone",`rotate(${-E*1.85} 69 76)`)}else if($){const z=o%6.8,E=(D,F)=>Math.sin(Math.PI*Math.max(0,Math.min(1,(z-D)/F)))**2,B=2.8*E(1.1,1.45)-2.3*E(3.3,1.15)+.48*Math.sin(2.1*o),Y=E(1.2,.3)+E(1.55,.27)+E(3.46,.27),V=E(.36,.33)+E(2.61,.34)+E(3.73,.28)+E(4.04,.35)+E(5.35,.42);f.setAttribute("transform",`translate(0 ${-.42*w+.56*E(4.06,1.4)}) rotate(${.55*B+.48*Math.sin(o*1.07)} 58 58)`),d.setAttribute("transform",`rotate(${.7*w} 67 88)`),$.setAttribute("transform",`translate(0 ${-.33*w-.45*V}) rotate(${B} 80 80)`),M("shoulder",$.getAttribute("transform")),document.getElementById(`${t}-it-left`).setAttribute("transform",`rotate(${7*Y} 28 80)`),document.getElementById(`${t}-it-right`).setAttribute("transform",`rotate(${-8*V} 75 80)`)}i&&M("bubble",`translate(${.8*Math.sin(o*1.6)} ${-3.2+3.2*Math.cos(o*1.2)})`),i&&i.setAttribute("opacity",(.65+Math.sin(o*1.9)*.3).toFixed(2))}const c=document.getElementById(`${t}-s-head`),Q=document.getElementById(`${t}-s-torso`),P=document.getElementById(`${t}-s-upper`);if(n.sardaar==="break"&&P){const w=o%4.9/4.9,M=.5-.5*Math.cos(Math.PI*(w<.4?w/.4:(1-w)/.6));P.setAttribute("transform",`rotate(${2.24*M} 69 103)`),document.getElementById(`${t}-s-sleeve`).setAttribute("transform",`rotate(${.88*M} 36 100)`);const y=document.getElementById(`${t}-s-zz`),m=(w+.32)%1;y.setAttribute("transform",`translate(${35+9*m} ${49-16*m})`),y.setAttribute("opacity",Math.sin(Math.PI*m)**1.3)}else if(c&&Q){const w=Math.sin(o*1.35),M=n.sardaar==="happy"?Math.sin(o*1.9)*2.1:Math.sin(o*.75)*1.1;Q.setAttribute("transform",`translate(0, ${(w*-.8).toFixed(2)})`),c.setAttribute("transform",`translate(0, ${(-w).toFixed(2)}) rotate(${M.toFixed(2)} 57 68)`)}const g=document.getElementById(`${t}-go-bus`),h=document.getElementById(`${t}-bus-husam`),u=document.getElementById(`${t}-door-l`),p=document.getElementById(`${t}-door-r`),k=document.getElementById(`${t}-bus-led`),C=document.getElementById(`${t}-bus-rider`);if(n.husam==="break"&&g&&h){const w=Math.max(0,o-$2)%16.8,M=w>=8.4,y=M?16.8-w:w,m=N=>Math.max(0,Math.min(1,N)),H=N=>(N=m(N),N*N*(3-2*N)),x=N=>document.getElementById(t+"-"+N),S=(N,n1)=>x(N).setAttribute("transform",n1),z=(N,n1)=>N+(n1-N)*(y<2.1?1-(1-m((y-.55)/1.55))**2:m((y-7)/1.4)**2),E=y<2.1?z(M?148:-126,14):z(14,M?-126:148),B=H((y-2.2)/.55)*(1-H((y-6.32)/.56));g.setAttribute("transform",`translate(${E} 27) scale(1 1.14)`),u.setAttribute("transform",`translate(${-18*B} 0)`),p.setAttribute("transform",`translate(${18*B} 0)`),S("stair",`translate(0 ${-4*(1-B)})`),x("stair").setAttribute("opacity",B);const Y=M?"17 WLOO":"17 GUELPH";k.textContent!==Y&&(k.textContent=Y),C.setAttribute("transform",`translate(38 ${33-17.5*H((y-5.72)/.56)})`);const V=[[17,118],[27,118],[34,118],[41,118],[48,118],[56,118],[66,112],[76,106],[87,100],[96,100],[106,100],[116,100]],D=y<3.62?m((y-2.6)/1.02)*4:4+m((y-3.62)/2.16)*6,F=Math.min(9,Math.floor(D)),A=D-F,[I,O]=V[F],[X,q]=V[F+1],[e1,o1]=V[F+2],J=M&&q<O&&o1<q,s1=M?0:H((y-3.86)/.13)*(1-H((y-4.11)/.14)),c1=H(J?(A-.31)/.69:(A-.25)/.75),l1=Math.sin(Math.PI*A)**2,Q1=I+(e1-I)*c1,a1=J?O+(q-O)*H(A/.25)+(o1-q)*H((Q1-X+5.8)/6.9)-1.1*l1:q<O?O+(q-O)*H(A/.25)+(o1-q)*H((A-.34)/.32)-1.55*l1:O+(o1-O)*H(A/.55)-(o1<O?1.95:2.65)*l1,v=(I+X+(e1-I)*A)/2,L=(O+q+(o1-O)*H(A))/2-10.5-l1*(.88+(O-o1)*.16),b=M?-1:1,R=m(Math.min(D,10-D)*2),W=[[Q1,a1],[X,q]];for(let N=0;N<2;N++){const n1=N===F%2,[_,U]=W[n1?0:1],$1=v+(N===0?-1:1)*(3.8-R*2),k1=($1+_)/2+b*(1+R*(.55+(n1?l1*3.25:0))),p1=`M${$1} ${L-1} L${k1} ${(L+U-3)/2} L${_} ${U-2.8}`;x("leg-"+N).setAttribute("d",p1),x("leg-edge-"+N).setAttribute("d",p1);const u1=R>.01?b:N===0?-1:1,L1=N===1?s1:0,w1=(n1?-10*l1:0)*(1-L1)+17*L1;S("step-"+N,`translate(${_} ${U}) scale(${u1} 1) rotate(${w1} ${4.35*L1} 0)`)}const i1=b*R*(3+l1*2);S("walk-core",`translate(${v} ${L+.3*Math.sin(o*2.1)}) rotate(${i1})`);const h1=y>2.23,T=y<2.57?"three":y<3.6?"profile":M?"three":"rear";for(const N of["wait","travel","three","profile","rear"]){const n1=N==="wait"?!h1:N==="travel"?h1:h1&&T===N;x(N).setAttribute("visibility",n1?"visible":"hidden")}S("travel",M?"translate(112 0) scale(-1 1)":"translate(0 0)");const j=H((y-3.32)/.63)*(1-H((y-5.14)/.4)),G=-b*Math.cos(Math.PI*D)*R;S("near-arm",`rotate(${-16*G-14*j} 57 73)`),S("far-arm",`rotate(${18*G-37*j} 68 74)`);const K=M?0:j;S("pack",`translate(${K*14} ${.45*l1-K*2.2-(M?3.85*j:0)}) translate(38 0) scale(${1+.37*K} 1) translate(-38 0)`),S("three",`rotate(${M?9*j:0} 57 64)`);const t1=M?8*j:-4*j;S("profile",`rotate(${t1+l1} 57 64)`),S("rear",`rotate(${-3.5*j+l1} 57 64)`),S("foot-shadow",`translate(${v} 0)`),x("foot-shadow").setAttribute("opacity",1-H((D-4)/1.3))}else{const w=document.getElementById(`${t}-hu-head`),M=document.getElementById(`${t}-hu-torso`);if(w&&M){const y=Math.sin(o*1.55+1.1),m=n.husam==="signature"?-3.7+Math.sin(o*1.75)*1.4:-1.4+Math.sin(o*.95)*.82,H=n.husam==="signature"?Math.abs(Math.sin(o*1.75))*-1.3:y*-.8;M.setAttribute("transform",`translate(0, ${H.toFixed(2)})`),w.setAttribute("transform",`translate(0, ${(H*1.15).toFixed(2)}) rotate(${m.toFixed(2)} 56 68)`)}}}function t2(t,n,o,a,l,e,s,r=0){const f="#2E2320",d="#292429",i="#E9AC86",$="#42393A",c=Q=>{const P=Q<0?r:0,g=a*(Q>0?1:-.13)+r*(Q>0?.56:-.46),h=`M-7 ${.2+1.15*P} Q-.6 ${-7.1+2.65*P} 7 ${.4+.24*P}`,u=h+` Q-.6 ${7.7-12.15*P} -7 ${.2+1.15*P}Z`,p=Q*13.7,k=33.8,C=`<g transform="translate(${l.x} ${l.y})">
        <ellipse rx="3.92" ry="${o?3.76:4.05}" fill="#624028"/>
        <circle cy="-.28" r="2.8" fill="#261F23"/>
        <circle cx="-1.1" cy="-1.54" r="1.32" fill="#FFF9EA"/>
        <circle cx="1.45" cy="1.28" r=".48" fill="#F0CDA4"/>
      </g>`;return`<g transform="translate(${p} ${k})">
      <g transform="translate(0 ${-3.1*g}) scale(${Q} 1) rotate(${o?-11+g*5:3} 0 -8)">
        <path d="M-8.4 -8 C-7.5 -11.7 2.3 -12.2 6.7 -9.9 Q9 -8.8 9.6 -6.3 Q2.5 -9 -5.7 -6.1 Q-8.5 -5.2 -8.4 -8Z" fill="#362D2B" stroke="#342A29" stroke-width=".82"/>
        <path d="M-4.9 -9 Q-1 -10 2.8 -9.6" stroke="#655552" stroke-width=".95" fill="none"/>
      </g>
      ${P>0?`
      <defs><clipPath id="${t}-wink-eye"><path d="${u}"/></clipPath></defs>
      <path d="${u}" fill="#FFF1D8"/>
      <g clip-path="url(#${t}-wink-eye)">
        ${C}
      </g>
      <path d="${h}" fill="none" stroke="#352827" stroke-width="${1.93+.76*P}"/>
      <path d="M-7 1.3 L-8.3 -.4 M-6.2 4.3 Q-4 2.25 -1.4 2.8" opacity="${P}" stroke="#BC7056" stroke-width="1.24" fill="none"/>
      `:n?'<path d="M-6 0 Q0 3.3 6 0" fill="none" stroke="#352827" stroke-width="2.05"/>':`
      <path d="M-7 .2 Q-.6 -7.1 7 .4 Q.2 7.7 -7 .2" fill="#FFF1D8"/>
      ${C}
      <path d="M-6.8 0 Q-.15 -7 6.85 0" fill="none" stroke="#352827" stroke-width="1.93"/>
      `}
      <g transform="scale(${Q} 1) translate(0 ${o?1.5:0})">
        <path d="M-11 -4.6 C-8 -6.5 6.6 -6.4 10.1 -5.2 Q12 -3.5 10.5 3.6 Q9.6 8.2 4.5 8.45 H-3.8 Q-9 8.2 -10 3.9 Q-11 -.1 -11 -4.6Z" fill="#B6D6D9" fill-opacity=".128" stroke="#72615B" stroke-width="1.12"/>
        <path d="M-10.6 -4.35 L-4.5 -5.4 M4 -5.55 L9.6 -4.9 M10.4 -3.6 L16.9 -4.9" fill="none" stroke="#4C4545" stroke-width="1.2"/>
        <path d="M-7.9 -4.3 L-4.4 -4.43 M5.9 7.56 Q8.3 6.9 8.7 4.9 M10.8 -4.02 L14.8 -4.8" fill="none" stroke="#FBEDD6" stroke-width=".89"/>
        <path d="M4.1 -4.65 L7.1 -4.5 L1.1 2.25 L-.6 2.1Z" fill="#FFFCF4" opacity=".24"/>
      </g>
    </g>`};return`<g stroke-linecap="round" stroke-linejoin="round">
    <!-- Pulled-back waves with silver temples. -->
    <path d="M-30 37 Q-36 32 -33 28 L-36.5 28 Q-32 24 -32 20 L-33.4 21.8 C-32.6 14 -29 12 -25 10 C-22 6 -14 4 -10 5 Q-7 1.2 -1 3.6 C4 1.8 9.3 2.6 14 5 Q20 4.2 25 10 Q31 12 32 21 L34.8 19.4 L33 26 L36.1 27.9 L33.5 28.8 Q35 35 28 41Z" fill="#393237" stroke="${d}" stroke-width="2.78"/>
    ${[-1,1].map(Q=>`<g transform="scale(${Q} 1)">
      <ellipse cx="30.3" cy="36.4" rx="5.35" ry="7.3" fill="#D69071" stroke="${f}" stroke-width="2.25"/>
      <path d="M31.6 34 Q35 32.8 32.6 38.6" fill="none" stroke="#A95C48" stroke-width="1.36"/>
    </g>`).join("")}
    <path d="M-30.5 31 C-30.9 13 -18.2 7 .1 7 C16.7 6.9 31 13.4 30.1 32 L29.5 42 C28.4 53 21.5 62 10 65 L-10 65 C-23 61 -28.3 53 -29.7 43Z" fill="${i}" stroke="${f}" stroke-width="2.35"/>
    <path d="M-26.5 30 C-25.8 15 -19 10 0 10 C20 10 26 16 26.6 30 C22 43 17 51 0 52 C-16.5 51 -22 43 -26.5 30Z" fill="#F2BB95"/>
    <path d="M-30 33 C-31 21 -26 13 -23 11 Q-14 2 -1 3 Q14 .4 22 9 Q32 16 30.5 33 L26.6 33 Q24.8 26 24.6 21 C21 14 15 12 11 13 Q1 15 -9 13 C-16.5 12 -23 15 -24.4 22 L-26.9 33Z" fill="#2E272A"/>
    <path d="M-13 10 Q-16 8.7 -16.9 6.1 M-7.9 9 Q-10 6.6 -9.2 5 M-2.7 9.4 L-3.1 5.8 M3.1 9.1 Q3.9 5.7 6.7 4.6 M8.3 9.5 Q11 6.9 15.4 6.7 M17.6 10.6 Q19.3 9.3 22 10.2" stroke="#5D5151" stroke-width="1.3" fill="none"/>
    ${[-1,1].map(Q=>`<g transform="scale(${Q} 1)">
      <path d="M23.3 15 Q29.1 17 31.1 25 L32.7 24.7 Q31.8 29 29.6 32 L28.3 40 L25.7 36 Q28.5 29 23.3 15Z" fill="#504449"/>
      <path d="M27.6 22 L30 27.3 M26.6 26 Q29.8 30 28 35.3" stroke="#786B6C" stroke-width="1.18" fill="none"/>
      <ellipse cx="20.2" cy="${41-(Q<0?1.95:.4)*r}" rx="${5.7+.77*r}" ry="${2.4+.4*r}" fill="#D97F64" opacity="${r===0?".46":.46+(Q<0?.36:.1)*r}"/>
    </g>`).join("")}
    <path d="M-28.3 33 Q-24.9 41 -19.5 44.8 C-10.6 51.1 -8.3 51.8 0 52 C9.2 52.1 13.4 49.3 19.4 44.8 Q25.5 40.4 28.6 33 Q31.7 48 25.2 57.2 L23.6 56.1 Q21 63.4 15.7 64.2 L16.1 65.5 Q8.1 69 -1 68.7 Q-10.4 69 -16.8 65 L-16.1 63.6 Q-21.3 62.6 -24.4 56.1 L-25.6 57.1 Q-31.2 46 -28.3 33Z" fill="#342D2F" stroke="#302A2D" stroke-width="2.45"/>
    <path d="M-25 44 Q-21 54 -16 55.5 L-17.7 52.6 Q-11.2 57.8 -7.4 57 L-6.5 56 L0 58.6 L8.2 56 Q10.2 58 17 52.7 L16.1 55.8 Q21 53.4 25.5 44 Q22 59.2 11.8 63 L12 61.7 Q1 67 -12.5 62 L-11 63.1 Q-22.4 58.8 -25 44Z" fill="#484043"/>
    ${[-1,1].map(Q=>`<g transform="scale(${Q} 1)">
      <path d="M25.7 43 L24.4 47 M20.8 49.5 L19 52.2 M16.3 56.8 L14.2 59.2 M10.3 58 L9.2 60.4 M6.1 57.4 L5 60.8 M2 59.6 L1.6 63.6" fill="none" stroke="#796F6B" stroke-width="1.32"/>
      <path d="M13.7 57 L11.8 59 M7 60.4 L6.45 62.6 M3.4 57.6 L3 59.2" stroke="#B7ABA1" stroke-width=".85"/>
    </g>`).join("")}
    ${c(-1)+c(1)}
    <path d="M-3 30.5 Q0 28.7 3 30.5" fill="none" stroke="#514646" stroke-width="1.5" transform="translate(0 ${o?1.5:0})"/>
    <path d="M-12.5 47.5 Q-11 45.8 0 46 C12.7 45.1 14 46.5 12.2 51.6 C10.5 57.1 -11.2 57.3 -12.5 51.6Z" fill="#E4A37E"/>
    <path d="M-19.1 49.2 C-17 43.2 -9.8 40.6 -1.7 42.4 L0 44.1 L1.3 42.4 Q13.6 40.9 18.8 49.1 L18.3 54.5 Q13.7 53.6 10.7 48.2 L4.7 48.8 L0 47.5 L-6.2 49.1 L-10.9 48 C-13 51.9 -14 53.7 -18.6 54Z" fill="#342B2C"/>
    <path d="M-2.3 36 Q-2 39 -4.7 40 Q-6.3 42.8 -.2 43.4 Q5.6 43.1 5.1 40.6" fill="#DF9474" stroke="#B86E51" stroke-width="1.45"/>
    <path d="M-2.2 40.5 Q.5 39.7 2.75 40.34" fill="none" stroke="#FCD5AE" stroke-width="1.26"/>
    <g transform="scale(${1-.48*e} 1)">
    <path d="M-10 ${51-s*1.8-1.26*r} Q-.2 ${49.1+s*5-e*2.4-1.26*r} 10 ${50.7-s*1.9} Q.2 ${49.1+s*5+e*6.4+2.2*r} -10 ${51-s*1.8-1.26*r}Z" fill="#682F31" stroke="#78382F" stroke-width="1.42"/>
    ${e>.26?`<path d="M-5.9 50.2 Q0 ${49.9-e} 6 50.1 Q0 ${49.5+e*2.3} -5.9 50.2" fill="#FFEBD4"/>`:""}
    </g>
    <path d="M-4 54.5 Q0 55.2 4.3 54.5 L3.3 57.1 Q0 58.5 -3.5 56.9Z" fill="#453533"/>
  </g>`}function k2(t,n=1){const o=.945-.087*n,a=-.14-.152*n,l=.56+.47*n,e=1.02+.185*n,s=($,c,Q=0)=>`${o*$+l*c} ${a*$+e*c+Q}`,r=($,c)=>s($,c).replace(" ",","),f=($,c,Q,P,g,h,u)=>`
    <g transform="translate(${r($,c)}) scale(${Q*.94} ${Q*(.96+.125*n)})">
      <path d="M-9.25 -.55 C-9.25 -6.25 9.25 -6.25 9.25 -.55 L9.25 .65 C9.25 6.6 -9.25 6.6 -9.25 .65Z" fill="#CB7035" stroke="#522C25" stroke-width="1.35"/>
      <path d="M-8.75 -.2 C-8 3.8 6.2 4.7 8.75 .2 Q7.4 5.2 -2.1 4.35 Q-8.8 3.9 -8.75 -.2Z" fill="#FFBC62"/>
      <path d="M-8.9 -.75 C-8.9 -5.95 8.9 -5.95 8.9 -.75 Q8.96 .6 7.2 1.48 Q6.8 3.45 5.3 2.17 Q3.65 2.9 1.1 2.98 Q.5 4.2 -.7 3 Q-4.2 2.96 -5.6 2.12 Q-7.65 2.72 -7.67 1.07 Q-9 .49 -8.9 -.75Z" fill="${g}"/>
      <ellipse cy="-.98" rx="8.82" ry="3.55" fill="${P}"/>
      <path d="M-7.3 -1.64 Q-6.15 -3.18 -3.27 -3.33" fill="none" stroke="${h}" stroke-width="1.05"/>
      ${u}
      <ellipse cx=".05" cy="-.52" rx="3.05" ry="1.87" fill="${g}"/>
      <ellipse cy="-.63" rx="2.75" ry="1.53" fill="#402123"/>
      <path d="M-2.26 -.1 Q-.3 -1.2 2.3 -.22 Q1.8 .85 0 .82 Q-1.7 .81 -2.26 -.1Z" fill="#784026"/>
    </g>`,d=`<g fill="none" stroke-width="1.08">
    <path d="M-6.95 .1 L-6 .6 M-.55 -3.32 L.6 -3.14 M5.3 .94 L6.15 .37" stroke="#FFED8F"/>
    <path d="M-4.12 1.22 L-3.69 .32 M3.29 -2.63 L4.31 -2.11" stroke="#6F372C"/>
    <path d="M-4.7 -1.4 L-3.96 -2.04 M6.53 -1.62 L7.18 -1.09 M.38 1.85 L1.35 1.57" stroke="#F7FFF8"/>
    <path d="M-1.85 1.74 l.48 .32 M4.1 -.7 l.5 -.46" stroke="#55D6D0"/>
  </g>`,i='<path d="M-7 .82 Q-7 -1.5 -3.4 -3.6 M-4 1.66 Q-4 .08 -2.7 -1.6 M1.67 1.98 Q2.76 .4 3.85 -2.99 M4.77 1.21 Q6.23 .18 6.54 -2.1" fill="none" stroke="#FFE5B1" stroke-width="1.13"/>';return`<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M${s(-30,-13)} L${s(-31,-13,-5.3)} Q${s(-31,-13,-7)} ${s(-28,-13,-7)} L${s(-5,-13,-7)} Q${s(0,-13,-4.3)} ${s(5,-13,-7)} L${s(28,-13,-7)} Q${s(32,-13,-7)} ${s(31,-13,-4)} L${s(30,-13)}Z" fill="#FFEDCB" stroke="#38272A" stroke-width="1.75"/>
    <path d="M${s(-28,-13,-4.6)} L${s(-28,-13,-1)} L${s(28,-13,-1)} L${s(28,-13,-4.6)}" fill="#F6C9A3" stroke="#EAA681" stroke-width="1.1"/>
    <path d="M${s(-35,5)} L${s(-30,-13)} L${s(30,-13)} L${s(35,5)}Z" fill="#FFF1D7" stroke="#342323" stroke-width="1.95"/>
    <path d="M${s(-29,-11)} L${s(29,-11)} L${s(33,4.75)} L${s(-33,4.75)}Z" fill="#F2CA95"/>
    <path d="M${s(-30,-13)} L${s(-35,5)} L${s(-34.6,5,8)} L${s(-30,-13,7.7)}Z" fill="#C65064" stroke="#38272A" stroke-width="1.95"/>
    <path d="M${s(-30.6,-11,4.35)} L${s(-34.6,4,4.35)}" stroke="#FFD9BF" stroke-width="1.6"/>
    ${f(-19.4,-7.54,.91,"#FFF1BE","#E9B875","#FFFDF7",i.replace("#FFE5B1","#CB7540"))}
    ${f(0,-7.62,.91,"#64372E","#462323","#AD6E52",d)}
    ${f(19.4,-7.54,.91,"#DA87BA","#A84479","#FFD5DF",'<path d="M-5 .43 l1.15 .48 M2.8 -3.15 l1.15 .45 M5.5 .43 l1.2 -.2" stroke="#FFF2DB" stroke-width="1.2"/>')}
    ${f(-21.05,.09,1.045,"#673329","#471F23","#AC6850",i)}
    ${f(0,.05,1.045,"#FF83A7","#D34373","#FFD6DC",d)}
    ${f(21.05,.09,1.045,"#F9AF46","#C26B30","#FFF5C8",'<path d="M-5.96 -.13 L-5 .13 M4.35 -2.44 l.26 .73 M5.37 .49 l.9 -.22" stroke="#AF5428" stroke-width="1.13"/>')}
    <path d="M${s(-35,5)} L${s(35,5)} L${s(34.5,5,8)} L${s(-34.6,5,8)}Z" fill="#F27883" stroke="#362327" stroke-width="1.98"/>
    <path d="M${s(-33,5,4.35)} L${s(33,5,4.35)}" stroke="#FFEDCF" stroke-width="1.75"/>
    <path d="M${s(-5,5,1)} Q${s(0,5,5.5)} ${s(5,5,1)}Z" fill="#903743"/>
  </g>`}function e2(t,n,o,a=null){const l="#2E2320",e="#CED9DF",s="#D5FF49",r=a?a.start??10:a===null?n%8.4:10,f=r>=0&&r<.46?Math.sin(r/.46*Math.PI)**.5:0,d=f*.65*Math.sin(r*49),i=f*(.7+1.05*Math.sin(r*69)),$=`<g transform="translate(${d} ${i})">`,c=(X,q,e1)=>{const o1=(r-X)/.34;if(o1<=0||o1>=1)return"";const J=a?.wide?26+Math.max(0,r-.18)*84:9,s1=Math.min(1,o1*8)*(1-o1*o1),c1=e1*(.34+.65*o1);return`<g transform="translate(${133+o1*J} ${85-q*o1-8*o1*o1}) scale(${c1})" opacity="${s1}">
      <path d="M-8 3 Q-13 -1 -7 -5 Q-6 -12 1 -9 Q6 -11 8 -5 Q14 -2 9 4 Q8 8 2 7 Q-3 11 -6 6 L-11 6Z" fill="#CDD3D5" stroke="#82858C" stroke-width="1.45"/>
      <path d="M-7 -3 Q-6 -9 0 -7 M4 -4 Q8 -4 8 0" stroke="#F7FAFB" stroke-width="2.3" fill="none"/>
     </g>`},Q=c(.01,7,1.04)+c(.135,3.6,.73),P=(X,q)=>Math.sin(Math.PI*Math.max(0,Math.min(1,(n%8.4-X)/q)))**2,g=P(1.6,1.15)+.42*P(2.85,.84),h=Math.sin(n*1.496),u=P(4.45,1.04),p=a?Math.max(0,Math.min(1,a.drive)):0,k=a?a.roll:0,C=p*Math.sin(n*10.5),w=(X,q)=>X+(q-X)*p,M=w(84,94),y=w(107,92),m=w(78,73),H=w(82,79),x=`<path d="M80 66 Q85 63 102 67 L106 73 Q102 80 94 81
      Q${m+11} ${H+7} ${m+10} ${H+6} L${M+6} ${y-3} L${M-5} ${y+3}
      Q${m-7} ${H+8} ${m-7} ${H} Q${m-7} ${H-6} ${m+3} ${H-8}Z" fill="#385780" stroke-width="2.5"/>
    <path d="M${m-4} ${H} l7 -4 -3 6 L${M} ${y-3} l-4 3Z" fill="#547BA9" stroke="none"/>
    <path d="M${m} ${H+4}l4 -3 M${M-4} ${y-6}l5 -2" stroke="#243B59" stroke-width="1.6" fill="none"/>
    <g transform="translate(${M} ${y}) rotate(${-6*p})">
      <path d="M-6 -2 L6 -4 L8 9 Q4 12 -14 11 Q-16 4 -7 3Z" fill="#292C35" stroke-width="2.25"/>
      <path d="M-11 8 H5 M-4 1 L2 0" stroke="#777F8B" stroke-width="1.6"/>
    </g>`,S=w(111,97),z=w(55,52)-.25*h,E=114-22*Math.min(1,p*2.85)-5*p,B=w(68,68)-.25*h,Y=Math.min(1,p*2.85),V=105-46*Y,D=82-22*Y,F=`M${S} ${z} Q${E+4} ${B} ${E} ${B} L${V} ${D}`,A=`<g>
    <path d="${F}" stroke-width="16.4" fill="none"/>
    <path d="${F}" stroke="#303440" stroke-width="11.9" fill="none"/>
    <path d="M${S+2} ${z} Q${E+5} ${B-3} ${E} ${B+2} L${V} ${D+2}" stroke="#4A505E" stroke-width="3.3" fill="none"/>
    <g transform="translate(${(S+E)/2+1} ${(z+B)/2}) rotate(${14+16*p})"><path d="M-6 0H6" stroke="${s}" stroke-width="2.5"/></g>
    <g transform="translate(${V} ${D}) rotate(${Math.atan2(D-B,V-E)*180/Math.PI-90})">
      <path d="M-5 -7H5V-3H-5Z" fill="#646B78" stroke-width="1.4"/>
      <rect x="-5.8" y="-4" width="11.6" height="12" rx="4.2" fill="#262934"/>
      <path d="M-3 2H0 M-2 5H1" stroke="#838896" stroke-width="1.35"/>
    </g>
  </g>`,I=(X,q,e1,o1)=>`<g transform="translate(${X} ${q}) scale(${e1})${a?` rotate(${-k*180/(Math.PI*22.75*e1)})`:""}">
    <circle r="21.5" fill="#27272F" stroke-width="2.5"/>
    <path d="M-19 1 Q-17 -15 -5 -18 M6 18 Q15 14 18 5" fill="none" stroke="#454854" stroke-width="1.7"/>
    <circle r="15.8" stroke="#17191F" stroke-width="2.3" fill="#505360"/>
    <circle r="13.8" fill="#21242B" stroke="#868F99" stroke-width=".94"/>
    ${[0,72,144,216,288].map(J=>`<path transform="rotate(${J})" d="M-2 -2 Q-3 -10 3 -14 L7 -13 Q0 -10 1 0Z" fill="#676C77" stroke-width="1.1"/>`).join("")}
    <circle r="${o1?10.6:8}" fill="${o1?"#ADB5BE":"#757D86"}" stroke-width="1.45"/>
    ${o1?Array.from({length:10},(J,s1)=>`<circle transform="rotate(${36*s1})" cy="-8.25" r=".86" stroke="none" fill="#424550"/>`).join(""):""}
    <circle r="5.95" fill="#434953" stroke-width="1.8"/>
  </g>`,O=(X,q,e1)=>`<g transform="translate(${X} ${q}) scale(${e1} 1)">
    <path d="M-5.1 -3.6 Q-.5 -6.7 4.8 -4.1" fill="none" stroke="#342627" stroke-width="2.35"/>
    ${o?'<path d="M-3.3 .7 Q-.3 2.8 3.2 .35" fill="none" stroke-width="1.85"/>':`
      <path d="M-4 .6 Q-.7 -3.7 4.3 .15 Q1 3.3 -4 .6" fill="#FFF1D6" stroke="none"/>
      <circle cx="${-.8-p}" cy="-.2" r="2.68" fill="#382526" stroke="none"/>
      <path d="M-4 .25 Q-.95 -3.65 4 .1" fill="none" stroke-width="1.28"/>
      <circle cx="${-1.52-p}" cy="-.95" r=".95" fill="#FFFDEE" stroke="none"/>`}
  </g>`;return`<g stroke="${l}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="74" cy="118" rx="69" ry="4" fill="#2A2125" stroke="none" opacity=".23"/>
    ${a?'<path d="M80 102h11" stroke-width="4"/><path d="M80 102h11" stroke="#A6B1BB" stroke-width="1.7"/>':""}<ellipse cx="86" cy="118.2" rx="14" ry="2" fill="#231D21" stroke="none" opacity="${.35*(1-p)}"/>
    ${I(120,a?118-22.75*.95:97,.95,!1)}
    ${$}
    <path d="M83 91 L121 92 Q128 94 123 100 L83 103Z" fill="#353B46" stroke-width="2.3"/>
    <path d="M88 94 L117 94 M91 100 L115 98" stroke="#7F8791" stroke-width="1.25"/>
    <circle cx="120" cy="96.3" r="2.5" fill="#9CA6B0" stroke-width="1.3"/>
    <path d="M97 89 L120 82 L132 83 L133 90 L108 94Z" fill="#656F7B"/>
    <path d="M131 84 L135 83 L136 87 L132 89Z" fill="#242630" stroke="#ABB7BC" stroke-width="1.3"/>
    <path d="M107 88 L127 84 L127 86 L111 90Z" fill="#C2CDD5" stroke="none"/>
    <path d="M88 71 L110 68 L135 68 L140 73 L135 74 L126 71 L113 81 L93 87Z" fill="#2C323C"/>
    <path d="M100 67 L112 67 L129 60 L136 64 L130 70 L113 78 L94 82Z" fill="${e}"/>
    <path d="M105 70 L130 62 L132 64 L111 74Z" fill="#F8FAFA" stroke="none"/>
    <path d="M131 64 L136 64 L135 68 L129 69Z" fill="#FB6260" stroke-width="1.35"/>
    <path d="M46 78 Q46 101 61 104 H96" stroke-width="7.5" fill="none"/>
    <path d="M46 78 Q46 101 60 103 H95" stroke="#9E7360" stroke-width="3" fill="none"/>
    <path d="M50 78 L95 69 L104 80 L95 101 L61 102 L50 93Z" fill="#343943"/>
    <path d="M53 87 Q56 98 62 100 H76 M66 78 L75 83 L95 77" stroke="#778391" stroke-width="1.6" fill="none"/>
    <circle cx="68" cy="93" r="8" fill="#191E25"/>
    <circle cx="68" cy="93" r="5.8" fill="#3C424E" stroke="#6A727B" stroke-width="1.6"/>
    <path d="M64 93 H72" stroke="#79818B" stroke-width="1.6"/>
    <path d="M77 67 Q93 66 101 63 L120 60 L125 65 L110 72 L80 77Z" fill="#282A31"/>
    <path d="M98 68 L115 64" stroke="#5F636E" stroke-width="1.7"/>
${a?x:`    <path d="M80 66 Q85 63 102 67 L106 73 Q102 80 94 81 L85 86 L90 106 L79 111 C75 102 71 89 72 82 Q73 76 82 73Z" fill="#385780" stroke-width="2.5"/>
    <path d="M77 82 L84 78 L79 86 L83 105 L79 107 Q74 88 77 82Z" fill="#547BA9" stroke="none"/>
    <path d="M87 86 L91 79 M77 92 L82 90 M82 101 L87 99" stroke="#243B59" stroke-width="1.6" fill="none"/>
    <path d="M78 105 L90 103 L92 116 Q88 119 70 118 Q68 111 77 110Z" fill="#292C35" stroke-width="2.25"/>
    <path d="M73 115 H89 M80 108 L86 107" stroke="#777F8B" stroke-width="1.6"/>`}
    <!-- A relaxed elbow and high-visibility riding jacket. -->
    <g transform="translate(${-7*p} ${-.42*h}) rotate(${-8*p} 90 68)">
      <path d="M74 44 Q66 42 56 54 L47 53 L44 61 L67 65 L77 56Z" fill="#373742"/>
      <path d="M58 53 L62 59" stroke="${s}" stroke-width="2.65"/>
      <path d="M63 53 Q65 45 82 44 L102 42 Q115 42 119 54 L113 68 Q107 74 83 72 L64 66 Q61 59 63 53Z" fill="#282931" stroke-width="2.65"/>
      <path d="M67 62 L72 51 L82 46 L87 52 L79 62 L82 68Z" stroke="none" fill="#3D404B"/>
      <path d="M59 52 L67 45 L73 45 L70 51 L64 55Z M97 46 L108 42 L116 47 L111 54 L99 54 L94 51Z" fill="${s}" stroke-width="1.1"/>
      <path d="M86 53 Q79 60 78 67 M82 70 Q91 69 101 65" stroke="#171B22" stroke-width="1.55" fill="none"/>
      <path d="M82 65 L99 61" stroke="#E5FF7D" stroke-width="1.9"/>
      <path d="M88 57 L93 56" stroke="#E4E9EB" stroke-width="1.55"/>
      ${a?"":`<path d="M107 53 Q115 46 120 53 Q125 61 120 68 L113 81 L102 78 L105 65 L102 57" fill="#303440" stroke-width="2.45"/>
      <path d="M113 53 Q120 56 117 64 L111 77 L107 76 L110 64Z" fill="#444955" stroke="none"/>
      <path d="M105 63 L120 65" stroke="${s}" stroke-width="2.1"/>
      <path d="M102 75 L113 78 L111 82 L103 81Z" fill="#535962" stroke-width="1.25"/>
      <path d="M102 79 Q97 81 99 85 L103 88 Q108 90 110 86 L111 81Z" fill="#242730"/>
      <path d="M102 83 L106 84 M105 80 L108 81" stroke="#767B86" stroke-width="1.1"/>`}
    </g>
    </g>
    <!-- Fork, brake, tank and slanted nose. -->
    ${I(28,a?118-22.75:96,1,!0)}
    ${$}
    <path d="M28 ${a?95.25:96} L49 58" stroke-width="8"/>
    <path d="M28 ${a?95.25:96} L49 58" stroke="#88949E" stroke-width="4.6"/>
    <path d="M31 87 L43 65" stroke="#E7F5FB" stroke-width="1.65"/>
    <circle cx="28" cy="${a?95.25:96}" r="3.4" fill="#C6D2D9" stroke-width="1.7"/>
    <circle cx="34" cy="84" r="3" fill="#FFAB3C" stroke-width="1.4"/>
    <path d="M11 80 Q19 69 37 72 L45 81 L41 83 Q32 75 11 80Z" fill="${e}" stroke-width="1.7"/>
    <path d="M19 76 L31 74" stroke="#FBFEFF" stroke-width="1.7"/>
    <path d="M37 65 L27 49 L19 47" stroke-width="3" fill="none"/>
    <path d="M16 42 L26 44 Q30 48 26 51 L15 48Z" fill="#606D7C" stroke-width="1.7"/>
    <path d="M39 56 L54 58 L46 64" stroke-width="4.7" fill="none"/>
    <path d="M44 59 Q40 55 44 51 Q48 49 53 51 L55 58 L50 59Z" fill="#30333C"/>
    <path d="M45 53 L46 55 M48 52 L49 54" stroke="#696D79" stroke-width="1.25"/>
    <path d="M37 68 L50 60 Q63 53 72 59 L83 67 L73 78 L52 77Z" fill="${e}" stroke-width="2.2"/>
    <path d="M46 65 L60 59 Q67 57 75 63 L65 63 L52 68Z" fill="#F7FCFF" stroke="none"/>
    <path d="M57 71 L75 63 L80 67 L73 75Z" fill="#9CAAB8" stroke="none"/>
    <path d="M55 65 L63 62 L66 63 L58 66Z M59 67 L67 64 L70 65 L62 68Z" fill="#CC3841" stroke="none"/>
    <path d="M30 54 L42 52 L50 64 L41 72 L23 74 L23 63Z" fill="#4A5360"/>
    <path d="M33 56 L41 55 L44 59 L29 60Z" fill="#697887" stroke="none"/>
    <path d="M25 62 L36 63 L32 71 L25 70Z" fill="#FFFADE" stroke-width="1.4"/>
    <path d="M26 68 L32 67" stroke="#C6D0D0" stroke-width="1.05"/>
    <path d="M31 73 L46 62 L68 70 L59 83 L48 79 L43 75 L29 79Z" fill="${e}" stroke-width="1.9"/>
    <path d="M33 75 L47 65 L62 70 L50 69Z" stroke="none" fill="#FFFFFF"/>
    <path d="M43 74 L64 71 L59 81 L54 77Z" stroke="none" fill="#919FAB"/>
    <path d="M47 73 L58 74" stroke="#576575" stroke-width="1.45"/>
    ${a?A+`<path d="M83 103h6" stroke="#9197A1" stroke-width="2.45" opacity="${p}"/>`:""}
    <!-- Lifted silver visor, clear opening and dark beard. -->
    <g transform="translate(${-10*p} ${-.46*h+.68*g+-.15*p+.2*C}) rotate(${-4*g+.46*h-7*p} 89 51)">
      <g transform="rotate(${1.8*Math.sin(n*2.244)+4*g-29*p+6*C} 110 39)">
        <path d="M104 36 Q111 33 116 37 C120 39 119 43 122 45 L120 45 Q121 47 123 48 C118 50 115 47 114 45 L114 47 Q110 46 109 42Z" fill="#363038" stroke-width="2.4"/>
        <path d="M114 38 Q117 39 118 43 L120 46 Q116 44 116 42Z" fill="#534C50" stroke="none"/>
        <path d="M112 36 L110 42" stroke="#181923" stroke-width="2.6"/>
      </g>
      <path d="M66 42 Q59 35 59 25 C60 10 71 4 84 3 C104 1.7 115 11 115 27 Q115 42 102 51 L89 56 Q77 59 67 50Z" fill="${e}" stroke-width="2.8"/>
      <path d="M61 24 Q63 5 86 5 Q103 5 108 17 Q97 11 90 13 L65 23Z" stroke="none" fill="#F6FCFE"/>
      <path d="M108 13 Q116 21 112 35 Q108 46 93 51 L100 40 L102 30 Q108 23 108 13Z" stroke="none" fill="#8A99A7"/>
      <path d="M69 12 Q77 7 93 8 L89 11 L74 14Z" fill="#A2ADB5" stroke="#7C8C98" stroke-width="1"/>
      <path d="M62 24 Q75 16 100 23 Q105 32 95 40 L73 48 L64 41 Q60 34 62 24Z" fill="#2C2B31" stroke-width="2.25"/>
      <path d="M66 26 Q76 21 94 25 Q97 31 91 39 L77 45 L69 40 Q65 36 66 26Z" fill="#EAB28F" stroke-width="1.35"/>
      <path d="M67 34 Q68 42 77 42 Q88 40 94 31 L91 41 L79 46 L67 41Z" fill="#554743" stroke="none"/>
      ${O(71.8,31.8,.81)+O(86,30.85,1)}
      <path d="M77.4 33.4 L75.9 36 Q77.5 37 79.4 35.9" fill="none" stroke="#AA674D" stroke-width="1.15"/>
      <path d="M70 41 Q73 37 77 38 Q84 36 87 40 Q82 38.8 78 40.2 Q74 39.6 70 41Z" fill="#372827" stroke="#372827" stroke-width=".68"/>
      <path d="M61 24 Q76 16 100 23 L99 26 Q81 20 62 27Z" fill="#8496A2" stroke-width="1.7"/>
      <path d="M65 23.7 Q77 18.6 93 21.6" fill="none" stroke="white" stroke-width="${1+u*.75}" opacity="${.52+u*.48}"/>
      <path d="M63 40 Q75 46 97 35 L105 34 Q100 45 90 52 L79 56 L69 53Z" fill="#BBC9D1" stroke-width="2.15"/>
      <path d="M90 41 L102 36 L96 44 L82 53Z" stroke="none" fill="#8797A7"/>
      <path d="M67 44 Q74 47 84 44 L79 51 H71Z" fill="#535F6A" stroke-width="1.1"/>
      <path d="M70 47 H79 M72 49 H77" stroke="#232932" stroke-width="1.1"/>
      <path d="M87 43 L95 40" stroke="#F8FCFF" stroke-width="1.5"/>
      <circle cx="103" cy="26" r="4.1" fill="#8896A3" stroke="#5D6874" stroke-width="1.6"/>
      <circle cx="103" cy="26" r="1.4" fill="#F0F7FF" stroke="none"/>
      <path d="M100 16 L108 21 M100 12 L104 14" stroke="white" opacity="${.24+.76*u}" stroke-width="1.8"/>
    </g>
    </g>
    ${Q}
  </g>`}function f2(t,n,o,a=0,l=!1){const e="#2E2320",s="#385274",r="#273349",f="#EFAD82",d=U=>Math.min(1,Math.max(0,U)),i=U=>d(U)**2*(3-2*d(U)),$=(U,$1,k1)=>{const p1=d((U-$1)/k1);return Math.sin(p1*Math.PI)**2},c=(U,$1,k1)=>U+($1-U)*k1,Q=`<defs>${ot(o+"-sup-shadow")}
    <pattern id="${o}-sup-dots" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse">
      <rect width="5" height="5" fill="#28364C"/>
      <circle cx="1.3" cy="1.3" r=".55" fill="#78869D"/>
      <circle cx="3.8" cy="3.8" r=".55" fill="#78869D"/>
    </pattern>
  </defs>`,P=U=>`${Q}<g filter="url(#${o}-sup-shadow)" stroke-linecap="round" stroke-linejoin="round">${U}</g>`;if(t==="break")return P(`<g transform="translate(1 24) scale(1.08)">${e2(o,a,n)}</g>`);const g=t==="happy",h=l?g?Math.min(a,7.8):4.75:a%8.4,u=g?0:d((h-.24)/3.14)*6,p=Math.min(5,Math.floor(u)),k=u-p,C=Math.sin(k*Math.PI)**2,w=Math.sin(a*2.03),M=g?0:i((h-3.38)/.73)*(1-.76*i((h-6.94)/.65)),y=$(h,3.04,.56),m=g?.52*$(h,.42,.52)+.68*$(h,1.64,.56)+1.6*y:$(h,3.68,.98),H=g?.63*$(h,.44,1.4)+.36*$(h,1.72,.77)+1.35*$(h,2.75,1.72):$(h,4.2,1.86),x=g?Math.max($(h,.42,.52),.9*$(h,1.06,.3),.79*$(h,1.34,.36),.96*$(h,1.86,.51),.87*$(h,2.48,.4),1.42*$(h,3.12,.47),1.25*$(h,3.57,.54)):0,S=g?.58*i((h-.31)/.7)*(1-i((h-4.82)/.68))+.84*$(h,2.77,1.3):0,z=g?0:1-i((u-5.1)/.9),E=Math.sin(u*Math.PI)*z,B=U=>{if(g)return{x:104,y:151,s:.985};const $1=d(U/5),k1=.62*$1+.38*$1*$1;return{x:74+15*(1-k1),y:119+32*k1,s:.705+.295*k1}},Y=B(p-.46),V=B(p+.54),D=c(Y.s,V.s,k),F=c(Y.x,V.x,k)+D*(E*2.25-S*1.45),A=c(Y.y,V.y,k),I=-1.45*C*z+1.15*$(h,3.25,.43),O=2.1+I-.49*w+.8*m,X=E*1.33+.25*w,q=g?`url(#${o}-sup-dots)`:r,e1=g?"#172032":"#1C293E",o1=U=>{const $1=(p%2===0?-1:1)===U,k1=B($1?p-1:p),p1=B($1?p+1:p),u1=i((k-.08)/.83),L1=$1?C:0,w1=c(k1.x+U*16.6*k1.s,p1.x+U*16.6*p1.s,u1),j1=c(k1.y,p1.y,u1),Z1=(w1-F)/D,z1=151+(j1-A)/D-L1*7.4,y1=U*14.6,B1=111+I,x1=`M${y1} ${B1} Q${Z1+U*(.85+2*L1)} ${129+I-L1*5.2} ${Z1} ${z1-13.2}`,b1=L1*(2.6+3.8*Math.sin(k*Math.PI*2)),G1=c(k1.s,p1.s,u1)/D*(1.19+.067*L1);return`<g>
      <ellipse cx="${Z1}" cy="${z1+L1*7.4}" rx="11.3" ry="1.94" fill="#251D22" opacity="${.23-.16*L1}"/>
      <path d="${x1}" stroke="${e}" stroke-width="25.5" fill="none"/>
      <path d="${x1}" stroke="${s}" stroke-width="20.2" fill="none"/>
      <g transform="translate(${Z1} ${z1}) scale(${U*G1} ${G1}) rotate(${b1} 4 -1)">
        <path d="M-6.1 -17.5 L-5 -10 L6.8 -11" fill="none" stroke="#597498" stroke-width="1.85"/>
        <path d="M-7.9 -2 L-7.7 -7 Q-6 -9 3 -8.8 Q13 -8.4 13.2 -2.4 Q13 .2 9 .3 L-5 .3 Q-7.6 .2 -7.9 -2Z" fill="#483D3C" stroke="${e}" stroke-width="2.29"/>
        <path d="M-5 -2.1 H10.6" stroke="#B69674" stroke-width="1.6"/>
        <path d="M-.7 -6.1 L4 -6.2" stroke="#8E7B70" stroke-width="1.36"/>
      </g>
    </g>`},J=U=>`<g transform="scale(${U} 1)">
    <path d="M30 75 Q44 92 26 99 L19 93 Z" fill="#D18A6A" stroke="${e}" stroke-width="2.5"/>
    <path d="M21 61 Q37 61 41 81 Q37 87 28 87 L21 74Z" fill="${q}" stroke="${e}" stroke-width="2.75"/>
    <path d="M31 83 Q36 82 39 79" stroke="${e1}" stroke-width="2.4" fill="none"/>
  </g>`,s1=`
    <g transform="translate(0 60) scale(1.21 1.435) translate(0 -58)">
    ${g?J(1)+J(-1):""}
    <path d="M-18 58 Q-35 60 -33 74 Q-33 87 -34 96 C-26 102 25 103 33 96 Q34 78 32 69 Q31 60 18 58Z" fill="${q}" stroke="${e}" stroke-width="2.65"/>
    <path d="M-29 73 Q-28 92 -13 96 Q11 100 27 91 L31 76 L31 95 Q12 102 -31 95Z" fill="#172235" opacity=".68"/>
    <path d="M-14 56 L-9 70 L1 74 L12 69 L16 55Z" fill="#B96F53"/>
    ${g?`
      <path d="M-21 59 L-15 55 L0 72 L-14 69 L-19 74Z M21 59 L15 55 L0 72 L14 69 L19 74Z" fill="#162131" stroke="${e}" stroke-width="1.7"/>
      <path d="M0 73 V87" stroke="#131F33" stroke-width="2.15"/>
      <circle cx="0" cy="77" r="1.16" fill="#8491A4"/><circle cx="0" cy="83" r="1.16" fill="#8491A4"/>
      <path d="M13 77 Q19 78 25 76" stroke="#172538" stroke-width="1.6" fill="none"/>
      `:'<path d="M-15 61 Q-12 76 0 74 Q12 75 15 61Z" fill="#1C2736" stroke="#53627B" stroke-width="1.4"/>'}
  </g>`,c1=99.86-2.7*M-.24*I+w*.26,l1=3+7*M,Q1=.35+.65*M,a1=1.055+.159*M,v=-X*.87*Math.PI/180,L=U=>{const $1=U<0?-30.15:35.15,k1=U<0?13.65+1.85*M:2.8-1.93*M;return[l1+a1*($1*Math.cos(v)-k1*Math.sin(v)),c1+a1*($1*Math.sin(v)+k1*Math.cos(v))]},b=U=>{const[$1,k1]=L(U),p1=`M${U*44} 84 Q${U*(U<0?56:49)+M*4} ${k1+8.4} ${$1} ${k1}`;return`<g>
      <path d="${p1}" stroke="${e}" stroke-width="19.6" fill="none"/>
      <path d="${p1}" stroke="#DF9A73" stroke-width="14.7" fill="none"/>
      <g transform="scale(${U} 1)">
        <path d="M27 64 Q45 61 50 74 L54 88 Q49 94 34 94 L30 84Z" fill="${q}" stroke="${e}" stroke-width="2.55"/>
        <path d="M36 86 Q43 85 49 80" fill="none" stroke="#42516C" stroke-width="1.7"/>
        <path d="M36 92 Q46 92 53 87.5" fill="none" stroke="${e1}" stroke-width="3.1"/>
      </g>
    </g>`},R=U=>{const[$1,k1]=L(U);return`<g transform="translate(${$1} ${k1}) scale(${U*a1} ${a1}) rotate(${U<0?18:4})">
      <path d="M-4.8 -3 Q-6.2 -7 -2 -7 Q4.8 -6 5.2 -.3 Q5.7 6 -2 7.7 Q-8.1 8.2 -8.1 4.5 Q-8.3 2 -5 1 L-3 .5 Q-6 0 -4.8 -3Z" fill="${f}" stroke="${e}" stroke-width="2.23"/>
      <path d="M-4.6 1.2 L-.4 1 M-5 4.4 L-1 4.16" stroke="#B16D4C" stroke-width="1.36" fill="none"/>
    </g>`},W=g?"":`${b(-1)}${b(1)}
    <g transform="translate(${l1} ${c1}) rotate(${-X*.87}) scale(${a1})">
      ${k2(o,Q1)}
    </g>${R(-1)}${R(1)}`,i1=`<g transform="translate(0 ${O+.2*w}) scale(${g?-.91:1} 1)">
      <path d="M-18 19 C-34 18 -43 31 -38 45 Q-34 58 -21 59 L-9 42Z" fill="#302A2F" stroke="#2A2226" stroke-width="2.4"/>
      <g transform="rotate(${2.5*Math.sin(a*1.8)+E*3.4+1.6*m} -35 42)">
        <path d="M-37 39 C-45 39 -49 43 -49 50 Q-49 56 -53 59 Q-50 60 -47 58 L-48 62 C-41 61 -38 56 -39 51 Q-39 45 -33 45Z" fill="#322A30" stroke="#241D21" stroke-width="2.4"/>
        <path d="M-41 42 Q-46 43 -46 50 Q-46 55 -49 57 Q-44 55 -44 51 Q-44 45 -39 44Z" fill="#625558"/>
        <path d="M-41 48 Q-40 54 -44 57" fill="none" stroke="#534348" stroke-width="1.52"/>
        <path d="M-41.8 38.5 Q-38 36 -34 37 L-30 43 Q-33.6 45 -37 48Z" fill="#161820" stroke="#261E22" stroke-width="1.88"/>
        <path d="M-39.5 39.8 L-36.5 44.6" stroke="#5B5C65" stroke-width="1.5"/>
      </g>
    </g>`,h1=g?-1.5-S*3.1+w*.44+3.9*$(h,.87,1.2)+5*y:-X*.58+M*3.2,T=t==="signature"&&!l,j=T?i((h-3.96)/.14)*(1-i((h-4.29)/.18)):0,G=g?h<3.04||h>4.2:!T||h<3.78||h>4.65,K=t2(o,n&&G,g,H,{x:g?-.86:E*.22+M*.49,y:g?.22:.65*$(h,2.67,1.42)-.28*M},x,g?.09+.74*i((h-4.29)/1.01):.83+.17*M,j),t1=`<g transform="translate(${F} ${A}) scale(${D}) translate(0 -151)">
      <ellipse cx="0" cy="151.2" rx="44" ry="4.45" fill="${v1()}"/>
      ${o1(-1)}${o1(1)}${i1}
      <g transform="translate(0 ${O}) rotate(${X} 0 111)">
        ${s1}
        <g transform="translate(${-.33*E-S} ${m*1.8+.23*w}) rotate(${h1} 0 63) scale(1.047 1.017)">${K}</g>
        ${W}
      </g>
    </g>`,N=g&&[[.35,.975,"You",18,-4],[.99,1.775,"really",15,3],[1.79,2.38,"need",17,-4],[2.4,2.94,"to",17,3],[3.04,5.25,"FOCUS!",14,-6]].find(([U,$1])=>h>=U&&h<$1);let n1="";if(N){const[U,$1,k1,p1,u1]=N,L1=k1==="FOCUS!",w1=i((h-U)/.067)*(1-i((h-$1+.1)/.1)),j1=.88+.12*w1+(L1?.075:.052)*$(h,U,.29),Z1=L1?"#FFCB56":"#FFF5DD";n1=`<g transform="translate(32 ${36+(1-w1)*3-1.35*y}) rotate(${u1}) scale(${j1})" opacity="${w1}">
      <text font-family="Arial Rounded MT Bold, Helvetica Neue, Arial, sans-serif" text-anchor="middle" font-size="${p1}" font-weight="900" letter-spacing="-.6" fill="${Z1}" stroke="#352530" stroke-width="3.2" paint-order="stroke" y="5">${k1}</text>
      ${L1?'<path d="M-12 -13 l-2 -5 M-4 -14 L-3 -21 M5 -13 L9 -18 M-12 13 L-4 12 L17 13" stroke="#F69441" stroke-width="2.45" fill="none"/>':""}
    </g>`}const _=g||l?1:(a<8.4?1:i(h/.22))*(1-i((h-7.83)/.55));return P(`<g opacity="${_}">${t1}${n1}</g>`)}function p2(t,n,o){const a=2*Math.PI,l=n%8/8,e=(x,S)=>o?S:x,s=e(["#A7D4EB","#E3EFED","#FFF0CF"],["#444E7A","#E79378","#FFE295"]),r=e("#976855","#664456"),f=e("#795766","#513954"),d=e("#EB9846","#BC5745"),i=e("#FFCB60","#E98C45"),$=e("#FDD989","#FFB953"),c=e("#CA8268","#975C58"),Q=e("#7995A5","#65566E"),P=e("#FFFDF5","#FFCF9E"),g=e("#BDD28E","#827D64"),h=e("#94B578","#615F56"),u=(x,S)=>`<path d="${x}" fill="${S}"/>`,p=(x,S,z)=>`<path d="${x}" fill="none" stroke="${S}" stroke-width="${z}"/>`,k=e("#789D76","#534E5B"),C=(x,S,z,E,B,Y=1)=>`<g transform="translate(${x} ${S}) rotate(${z}) scale(${E} ${E*Y})">
    ${u("M0 -6 L1.5 -3.4 3.4 -4.4 2.7 -.8 5.6 -2 5 0 6 1 2 3.1 .5 2.7 -.4 3 -2 3.2 -6 1 -4.9 -.2 -5.5 -2.1 -2.6 -.9 -3.3 -4.4 -1.6 -3.3Z",B)}
    ${p("M0 -.8 V5",e("#BD7341","#A35441"),.8)}
  </g>`,w=[[32,.09,.84,d],[225,.65,.83,i],[250,.21,.59,d],[52,.53,.55,i]].map(([x,S,z,E],B)=>{const Y=(l+S)%1,V=Y*a*2+B;return C(x+Math.sin(V)*9-4*Y,-9+Y*224+Math.cos(2*V)*2.2,38+Math.sin(V+.65)*72+360*Y,z,E,.7+.3*Math.cos(V*2))}).join(""),M=(x,S,z,E)=>`<g transform="translate(${x} ${S}) scale(${z})">
    ${u("M-28 -2 Q-31 -8 -20 -12 Q-19 -20 -10 -19 L-11 -22 Q-3 -25 2 -21 Q10 -28 15 -20 L19 -21 L18 -17 Q29 -16 28 -8 L31 -8 Q36 2 26 5 Q27 10 21 11 L22 14 Q14 17 11 14 Q5 22 -4 17 L-5 21 Q-14 20 -17 13 Q-27 14 -26 9 L-30 10 Q-35 6 -28 -2Z",E)}
  </g>`,y=x=>`<g transform="${x?"translate(272 -3) scale(-1 1.12)":"translate(0 0)"}">
    ${u("M-3 121 Q9 111 8 89 Q3 42 -3 44 L-3 30 L9 45 11 20 H16 L13 50 Q24 43 34 25 L39 24 Q34 42 16 55 Q14 62 15 74 Q29 61 31 58 L37 57 Q25 69 16 81 Q14 106 24 121Z",r)}
    ${u("M-2 121 Q14 110 5 60 L1 46 Q10 54 12 73 L12 98 Q15 116 19 121Z",f)}
    ${p("M19 71 Q23 59 23 54 M23 67 Q34 65 43 62 M25 44 Q28 38 26 31 M12 47 L19 31",r,1.9)}
    ${M(3,22,1.06,e("#CE6B42","#8A4046"))}
    ${M(30,9,1.07,d)}
    ${M(62,-1,.62,i)}
    ${M(33,20,.73,i)}
    ${M(-4,45,.8,d)}
    ${M(1,59,.48,i)}
    ${M(35,55,.46,d)}
    ${M(45,49,.44,i)}
    ${M(56,19,.35,$)}
    ${u("M1 13 L5 10 10 10 7 14 3 15Z M10 22 L14 18 19 19 12 23Z M20 2 L25 0 29 1 26 4 21 5Z M0 40 L4 38 9 39 5 43 1 43Z M28 56 L32 53 36 53 32 57Z",i)}
    ${u("M35 20 L39 17 43 17 39 21 36 21Z M25 28 L30 25 34 25 29 29Z M39 49 L44 46 49 47 42 50Z M57 3 L61 0 65 1 62 4Z",$)}
  </g>`,m=(x,S,z)=>`<g transform="translate(${x} ${S}) scale(${z})" opacity=".75">
    ${u("M-29 1 Q-29 -3 -18 -4 C-14 -12 -5 -20 3 -9 Q12 -10 14 -4 Q26 -7 30 1Z",P)}
  </g>`,H=(x,S)=>`<g transform="translate(${x} ${S})">
    ${u("M0 0 H8 V13 H0Z",Q)}
    ${u("M0 0 H8 L0 8Z",e("#B4CAD0","#F4B469"))}
    ${p("M-.3 13 H8.3",e("#EBA384","#CC8461"),1.3)}
  </g>`;return`<defs>
    <linearGradient id="${t}-college-sky" x2="0" y2="1">
      <stop stop-color="${s[0]}"/><stop offset=".68" stop-color="${s[1]}"/><stop offset="1" stop-color="${s[2]}"/>
    </linearGradient>
  </defs>
  <g stroke-linejoin="round" stroke-linecap="round">
    <rect width="272" height="204" fill="${g}"/>
    <rect width="272" height="124" fill="url(#${t}-college-sky)"/>
    <circle cx="211" cy="52" r="17" fill="${e("#FFF4C0","#FFD887")}"/>
    ${m(64,65,.83)}${m(211,73,.72)}${m(175,27,.55)}
    ${u("M0 102 Q39 95 60 105 Q68 89 81 99 Q110 86 136 101 Q154 92 174 103 Q181 89 194 95 Q208 91 218 105 Q248 94 272 97 V124 H0Z",e("#A4BCAF","#8C6C70"))}
    ${u("M0 69 H43 V79 H68 V124 H0Z",c)}
    ${u("M43 80 H68 V124 H43Z",e("#AE725D","#82545A"))}
    ${p("M0 68 H44 M44 79 H69",e("#996C63","#6E4A5C"),2.8)}
    ${[4,17,30,46,57].map(x=>H(x,x>43?85:75)+H(x,x>43?103:96)).join("")}
    ${p("M0 91 H42 M43 100 H68",e("#E9A282","#B3725B"),1.8)}
    ${u("M186 112 H272 V124 H186Z",Q)}
    ${u("M187 102 L209 88 Q223 97 236 77 Q244 91 272 98 V105 H187Z",e("#F7F7F0","#F7C9A0"))}
    ${u("M195 103 H260 V123 H195Z",e("#ECE9DB","#BE8E7F"))}
    ${u("M216 103 L236 77 L232 103 V123 H216Z M245 103 H257 V123 H245Z",e("#CCD5D7","#967684"))}
    ${u("M232 103 H245 V123 H232Z",Q)}
    ${p("M187 103 H267",e("#FFFDF7","#FFE0B1"),3.3)}
    ${u("M0 118 Q18 104 29 116 Q33 111 41 115 Q58 110 71 116 Q86 107 105 120 Q135 114 164 118 Q191 109 202 117 Q211 113 220 118 L226 124 H0Z M246 124 Q250 111 258 118 Q265 112 272 114 V124Z",k)}
    ${u("M0 124 H272 V134 Q236 129 219 133 Q184 140 150 135 Q64 129 0 143Z",h)}
    ${u("M0 153 Q122 148 272 153 V173 Q149 168 0 176Z",e("#E9CEAE","#B48673"))}
    ${p("M0 153 Q122 148 272 153",e("#FBE4BC","#CD9F79"),2)}
    ${p("M42 153 L21 175 M224 153 L248 172 M189 152 L202 171 M78 151 L65 174",e("#D3B99E","#9F7466"),1.35)}
    ${u("M0 179 Q25 172 62 182 L39 184 Q51 189 74 188 L39 193 53 197 0 204Z M272 184 Q237 177 229 182 L244 186 Q211 186 204 194 Q231 192 238 197 L221 204 H272Z",h)}
    ${p("M20 145 l-3 -4 M22 145 l1 -5 M25 145 l4 -3 M51 181 l-1 -4 M54 181 l3 -3 M234 148 l-4 -3 M237 147 l2 -4 M255 190 l2 -5 M252 190 l-3 -4 M12 193 l-3 -3 M15 193 l1 -5",k,1.65)}
    ${y(!1)}${y(!0)}
    ${[[36,139,15,.62],[7,159,40,.65],[57,165,120,.55],[32,189,50,.88],[64,201,100,.76],[230,163,64,.71],[244,184,82,.69],[222,197,138,1.1],[267,138,180,.5],[248,132,81,.58],[24,127,4,.48]].map(([x,S,z,E],B)=>C(x,S,z,E,B%2?d:i,.68)).join("")}
    ${w}
  </g>`}function L2(t,n,o,{head:a,defs:l,paint:e,oval:s,line:r,lens:f,ref:d}){const i=n%8,$=Math.PI,c=i*$/4,Q=T=>(T=Math.max(0,Math.min(T,1)),T*T*(3-2*T)),P=(T,j)=>Q((i-T)/(j-T)),g=(T,j)=>Math.sin($*Math.max(0,Math.min(1,(i-T)/j)))**2,h=P(.86,1.75)-P(6.16,7.18),u=g(.5,.68)+.69*g(6.85,.64),p=g(1.52,.55)+.72*g(4.32,.65),k=P(.72,1.64)-P(6.44,7.42),C=Math.sin(2*c),w=Math.sin(3*c),M="#302633",y="#181C2D",m="#C82847",H="#851B39",x="#204E48",S="#FFCA9D",z="#FBC356",E=T=>[-1,1].map(j=>`<g transform="scale(${j} 1)">${T(j)}</g>`).join(""),B=3.4*u-1.55*p+.6*w,Y=2.7*C+2.4*h-1.85*u,V=1.35+1.62*C-3.1*(1-h)-3.2*g(1.19,.47)+1.5*g(6.26,.5),D=V*$/180,F=Math.cos(D),A=Math.sin(D),I=.816+.184*h+.025*Math.sin($*h),O=I*.951,X=.9+1.85*C*h,q=159.5-123.5*h+4*u-2.4*p+.53*w,e1=o||g(1.6,.73)>.45||g(4.43,.64)>.66,o1=a(`
    ${[-10,14].map((T,j)=>`<g transform="translate(${T} 5)">
      ${r(`M-5 ${-8.2-k} Q0 ${-11-1.45*k} 5 ${-8.7-k}`,M,1.8)}
      ${e1?r("M-4.6 1.1 Q-.2 -4.6 4.6 1.1",M,2.35):`
      <g transform="translate(${.3-j*.36} ${-.53+1.14*u-.78*Math.sin($*h)}) scale(1 ${1-.25*k})">
        ${s(0,0,4.85,5.5,"#FFF7E4")}
        ${s(.2,0,3.75,4.5,d("iris"),M,1)}
        ${s(.25,-.46,2.51,3.22,"#211e26")}
        ${s(-1.05,-2.4,1.32,1.32,"#FFFCEB")+s(1.65,1.66,.67,.67,"#FFF5CF")}
        ${r("M-4.5 -1.68 Q-.7 -6.9 4.37 -2.2",M,1.38)}
      </g>`}
    </g>`).join("")}
    ${r("M-24 1 L-20 3 M0 4.5 Q2 3 4 4.5 M24 3 L28 1","#3E4B50",1.75)}
    ${f(-10,!1)+f(14,!1)}
    ${r("M2.5 8.5 L4.4 11 L1.7 11.8","#C57859",1.32)}
    <g transform="translate(2 16) scale(${.78+.22*k} ${.61+.39*k})">
      ${e("M-9.25 -.2 Q-.8 1.3 9.5 -.3 Q7.5 6.6 .4 6.6 Q-6.4 6.6 -9.25 -.2Z","#923F44","#612B32",1.55)}
      ${e("M-8.1 .35 Q0 1.85 8.3 .17 Q6.4 4.05 0 4.08 Q-5.85 4.08 -8.1 .35Z","#FFFFED")}
      ${e("M-3.6 5 Q0 3.67 4 5 Q.4 6.9 -3.6 5Z","#FF8B77")}
    </g>`),J=7*Math.sin(4*c-.8)+21*g(1.08,.96)-19*g(1.83,.78)+9*g(2.4,.62)+12*g(4.35,.62)-16*g(6.36,.78),s1=`
    ${e("M-34 -21 C-33 -33 -25 -39 -15 -39 Q-8 -42 1 -40 Q12 -41 20 -38 Q32 -35 34 -20 Q14 -15 -34 -21Z","#141727",M,2.45)}
    ${e("M-30 -26 Q-23 -39 -10 -36 Q-18 -33 -20 -25Z M-12 -26 Q-9 -35 4 -37 Q-3 -32 -3 -26Z","#2C3347")}
    ${r("M13 -36 Q19 -33 20 -24 M-21 -35 L-18 -27","#353B50",1.32)}
    ${e("M-45 -12 C-45 -21 -25 -26 -2 -26 C25 -26 45 -22 45 -12 Q45 -7 34 -6 C27 -17 -26 -17 -34 -6 Q-44 -7 -45 -12Z","#20263A","#191825",2.35)}
    ${r("M-40 -15 C-31 -23 -7 -23 3 -23 M10 -23 Q24 -23 31 -20","#485068",1.4)}
    ${r("M-33 -9 Q-10 -19 24 -13","#0D1322",1.55)}
    <g transform="translate(38.4 -10) rotate(${J-9})">
      ${r("M0 0 Q2 6 .5 12","#714127",2.54)+r("M0 0 Q2 6 .5 12",z,1.2)}
      ${e("M-1 10 Q-4 13 -3 21 L4.5 21 Q4.8 13 2.5 10Z","#E89A35","#65372B",1.32)}
      ${r("M0 13 L-1 19 M2.1 14 L2.3 18.5","#FFDC72",1.13)}
      ${s(.75,10,2.55,2.1,z,"#663120",1.2)}
    </g>`,c1=`<g transform="translate(${-.65+1.2*C} ${105.6+5.1*h+B+.53*w}) rotate(${Y} 0 24) scale(1.045 1.025)">
    ${s(0,-9,44.8,9,y,M,2)}
    ${o1}${s1}
  </g>`,l1="#A6A39C",Q1="#726F73",a1="#B4CAE9",v=`${s(0,193,39,5.2,"#31253344")}
    ${e("M-19 155 L19 155 L20 177 L19 187 L5.4 187 L0 166 L-5.4 187 L-19 187 L-20 177Z","#676674",M,2.35)}
    ${E(()=>`
      ${e("M1 166 L13 169 L15 180 L7 178 L9 185 L6 185Z","#4A4956")}
      ${r("M9 178 L16 180 M14 183 L17 182","#9B9793",1.28)}
      ${e("M6 185 Q12 183 20 185 L23 187 Q29 188 28 194 Q17 196 5 194Z","#442F34",M,2.25)}
      ${r("M9 192 H26","#A17856",1.45)}
      ${r("M16 187 Q20 187 21 189","#8E6759",1.5)}`)}
    `,L=`<g transform="translate(0 ${B})">
    ${e("M-11 124 Q-22 123 -27 128 L-30 178 L-15 183 L0 155 L16 183 L30 178 L27 128 Q20 121 11 124Z",H,M,2.25)}
    ${e("M-17 130 L17 130 L15 169 L6 174 L0 166 L-5 174 L-15 169Z",l1,M,1.85)}
    ${e("M-12 134 L12 134 L6.4 144 L4 156 L0 159 L-5 155 L-6.4 144Z",a1,"#4A4254",1.25)}
    ${r("M-3.2 145 L-2.2 155 M-.9 145 L-.2 157 M1.4 146 L1.4 156 M3.6 145 L3.2 155","#637FAB",.95)}
    ${r("M-1 157 L-1 164 L3 169",Q1,1.16)}
    ${s(.04,161.5,1.62,1.62,"#3A3137")}
    ${s(-.34,161.2,.5,.53,"#BFB5AE")}
    ${e("M-10 128 H10 L8 141 L0 147 L-8 141Z","#DE9066",M,1.45)}
    ${E(T=>`
      ${e("M0 146 L10 139 L11 143 L4.5 151Z","#E5ECF0","#524552",1.1)}
      ${e("M12 137 L3.5 158 L10 151 L8 149 L13 148Z","#C7C3B9",Q1,1)}
      <g transform="rotate(${T*(.75*C+u)-h} 21 129)">
        ${e("M18 124 Q32 117 42 124 L36 142 Q30 146 29 152 Q29 167 33 181 Q26 186 16 183 L12 139Z",m,M,2.05)}
        ${e("M27 128 Q31 129 34 140 L29 151 L30 177 L24 171 L24 147Z",H)}
        ${r("M34 124 Q29 122 25 126 M25 153 Q25 163 29 178","#FA6769",1.7)}
        ${e("M7 146 Q13 142 22 135 Q24 155 28 183 Q23 187 11 186 Q8 166 8.5 156 Q8 151 7 146Z",x,M,1.84)}
        ${e("M11 148 L16 144 Q11 159 16 184 L12 184 Q9 158 11 148","#38655D")}
        ${e("M20 143 Q20 175 24 183 L27 182 Q23 159 22 144Z","#12383B")}
        ${e("M10 123 Q24 118 31 124 Q21 126 26 145 Q19 142 17 138 L6 149 L9 135Z","#DA3652","#712236",1.42)}
        ${r("M16 134 Q18 138 22 139 M25 123 Q20 124 19 130","#FA6970",1.44)}
      </g>`)}
    </g>`,b=T=>{const j=h*(1.8*T+.98*C*T),G=51+18.1*h+5.4*Math.sin($*h)+j,K=160+1.5*u-53*h+6*Math.sin($*h)+T*A*32+.55*B+h*T*1.15,t1=T*X+I*51.6*F-O*T*A*21,N=q+O*21*F+I*T*A*51.6;return{ex:G,ey:K,wx:t1,wy:N}},R=E(T=>{const{ex:j,ey:G}=b(T),K=130+B,t1=181-6.2*h+T*Math.sin(c*4-.48)*1.7+2.7*u+T*A*29+T*1.5,N=(G+t1)*.5,n1=j+11,_=j-11,U=K-.5-6*h;return`
      ${e(`M18 ${K-5} C34 ${U-3} ${j-19} ${U-8-10*h} ${j+3} ${G-9} Q${n1} ${G-9.6} ${n1} ${G-3}
        C${n1+2} ${N} ${n1+6} ${t1-2} ${j+1} ${t1}
        Q${j-3} ${t1+2} ${j-11} ${t1-7} L29 ${K+16} L15 ${K+14}Z`,m,M,2.4)}
      ${e(`M${j-7} ${G-3} L${j+10} ${G-2} C${j+12} ${N} ${j+3} ${N} ${j+5} ${t1-6}
        L${j+1} ${t1-1} C${j-10} ${t1-9} ${j-5} ${N} ${j-7} ${G-3}Z`,"#691C36")}
      ${r(`M${n1-3} ${N} Q${n1} ${t1-10} ${j+7} ${t1-6}`,"#F35563",1.65)}
      ${e(`M23 ${K-2} C37 ${U+5} ${j-19} ${U-6-5*h} ${_+5} ${G-4} L${j-2} ${G+1}
        C${j+3} ${N} ${j-6} ${t1-17} ${j} ${t1+1} Q${j-13} ${t1-8+7*h} 30 ${K+20}Z`,x,M,1.93)}
      ${e(`M${_} ${G+3} Q${j-14} ${N} ${j-3} ${t1-5} Q${j-4} ${N} ${j-3} ${G+1}Z`,"#153539")}
      ${r(`M${_-3} ${G+5} Q${j-18} ${N} ${j-12} ${t1-15}`,"#397064",1.58)}
      ${s(j,G,11.8,7.1,"#501B2B",M,1.72)}`}),W=E(T=>{const{ex:j,ey:G,wx:K,wy:t1}=b(T),N=Math.hypot(K-j,t1-G),n1=Math.atan2(K-j,G-t1)*180/$,_=N*.57,U=3.6+h*1.5,$1=9+h*2.1;return`<g transform="translate(${j} ${G}) rotate(${n1})">
      ${e(`M${-$1} 1 Q-12 ${-_*.31} -9.7 ${-_*.52} L-10.5 ${-_*.59} Q-9 ${-_*.85} -8.2 ${-_}
        L8 ${-_} Q9.6 ${-_*.65} 9.7 ${-_*.42} Q12.6 ${-_*.31} ${$1} 1 Q3 11 ${-$1} 1Z`,l1,M,2.16)}
      ${e(`M3 ${-_+1} L7.6 ${-_} L8.9 ${-_*.44} L2 ${-_*.26} L9.6 ${-_*.33} L10 .1 Q8 5 0 4.5 Q4 1 4 ${-_*.28}Z`,Q1)}
      ${r(`M-7.7 ${-_*.54} L-2.8 ${-_*.47} M-8.1 -1 L-5.6 ${-_*.33} M-6.6 ${-_*.69} L-5.1 ${-_*.86}`,"#D1CDC1",1.5)}
      ${r(`M-8.5 ${-_*.58} L-3 ${-_*.5}`,"#868286",1.19)}
      ${e(`M-8.6 ${-_} L-7 ${-_-U} Q0 ${-_-U-2} 7 ${-_-U} L8.5 ${-_} Q1 ${-_+5} -8.6 ${-_}Z`,a1,"#4C434B",1.45)}
      ${r(`M-5 ${-_-U+.8} L-5.3 ${-_+.3} M-2 ${-_-U+.6} L-2.2 ${-_+1.3} M1.1 ${-_-U+.3} L1.3 ${-_+1.3} M4.1 ${-_-U+.8} L4.4 ${-_+.5}`,"#6A81AB",.91)}
      ${e(`M-5.6 ${-_-U+.5} L-6.9 ${-N-1} Q0 ${-N-8} 6.9 ${-N-1} L5.6 ${-_-U+.5} Q0 ${-_-U+3.3} -5.6 ${-_-U+.5}Z`,S,M,1.77)}
      ${h>.4?r(`M3.7 ${-N+3.3} L3.3 ${-_-U-1.6}`,"#E4996E",1.55):""}
    </g>`}),i1=`<g transform="translate(${X} ${q}) rotate(${V}) scale(${I} ${O})">
    ${E(()=>s(50.5,16,8.2,10.6,S,M,1.96))}
    <rect x="-52.5" y="-28.25" width="105" height="58.5" rx="1.3" fill="#5F5D6C" stroke="${M}" stroke-width="1.8"/>
    <rect x="-51.35" y="-29.4" width="102.7" height="58.25" rx=".97" fill="#FFFBF2" stroke="${M}" stroke-width="1.55"/>
    ${r("M-48 -2 V-26 H48 V-2 M-24 25.5 H24","#DEBC72",.78)}
    ${E(()=>`
      ${e("M52 -2.4 H41 Q37.5 -2.4 37.5 1.5 V11.3 H30 Q27.5 11.3 27.5 15 V30.25 H52.5Z","#434251",M,1.51)}
      ${r("M38 11.5 L47.5 21 M29.6 14.6 V26.4","#68687D",.96)}
    `)}
    <g font-family="Georgia,Times New Roman,serif" fill="#302839" text-anchor="middle" font-weight="bold">
      <text y="-16.8" font-size="7.16">Graduation</text>
      ${r("M-17.5 -12.3 H-2.5 M2.5 -12.3 H17.5","#CC9532",.82)}
      ${e("M0 -13.8 L1.5 -12.3 L0 -10.8 L-1.5 -12.3Z","#C98C2F")}
      <text y="-4" font-size="6.9">Ittisak</text>
      <text y="3.1" font-size="5.55">Congratulations!</text>
      <text y="9.14" font-size="4.69" font-weight="normal" font-style="italic">Class of Miso</text>
    </g>
    <g transform="translate(0 18.7)">
      ${s(0,0,6.42,6.42,"#F6C34C","#AC6624",.83)}
      ${s(0,0,5.04,5.04,"#FFE799","#C89030",.67)}
      ${e("M-3.35 -3.2 H3.35 V.8 Q2.85 2.34 0 3.94 Q-3 2.3 -3.35 .8Z","#E6A335","#AA6127",.68)}
      ${r("M-2.6 .98 L0 -1 L2.6 .98","#FFF2A6",.97)}
    </g>
    ${E(T=>`<g transform="translate(51 ${15.6+T*.9})">
      ${e("M3.2 -7.9 Q1.6 -10.4 -1 -10.1 L-7.35 -8.6 C-11 -7.8 -10.2 -4.3 -7.9 -4.3 L-2.76 -4.8 L-9.7 -3.6 C-13.1 -3.2 -12.7 .8 -9.55 .85 L-10 1 C-13.05 2.5 -11.43 5.5 -8.86 5.3 L-6.8 5.2 C-9.36 6.42 -7.18 9.16 -4.61 9.4 L.9 10 Q6.3 10 7.4 4.75 L7.35 -1.4 Q6.8 -6.14 3.2 -7.9Z",S,M,1.87)}
      ${r("M-8 -4.2 L-.8 -5 M-9.5 .86 L-.6 .28 M-7.15 5.2 L-.8 5.1","#C47C59",1.13)}
      ${r("M3.52 6.35 Q5.3 5.27 5.3 2.65","#F2A16C",1.16)}
    </g>`)}
  </g>`,h1=E(T=>[[65,27,1.69,6],[75,47,2,3.8],[68,62,4.47,5.2]].map(([j,G,K,t1],N)=>{const n1=g(K+(T>0?.22:0),1.07);return n1<.01?"":`<g transform="translate(${j+6*n1} ${G-5*n1}) scale(${t1*n1})">
        ${e("M0 -1.23 Q.18 -.16 .9 0 Q.17 .14 0 1.23 Q-.16 .14 -.9 0 Q-.17 -.16 0 -1.23Z","#FFEE94","#AF5C27",.19)}
    </g>`}).join(""));return`${l}
    <defs><clipPath id="${t}-grad"><rect width="272" height="204" rx="11"/></clipPath></defs>
    <g clip-path="url(#${t}-grad)" stroke-linejoin="round" stroke-linecap="round">
       ${p2(t,i,O1.desk==="dark")}
       <g transform="translate(136 0)">
          ${v}${R}${L}${c1}${W}${i1}${h1}
       </g>
    </g>`}function u2(t,n){const o=t%9.8,a=u=>(u=Math.min(1,Math.max(0,u)),u*u*(3-2*u)),l=(u,p,k,C)=>a((o-u)/(p-u))*(1-a((o-k)/(C-k))),e=l(1.98,2.63,7.7,8.31),s=l(2.62,3.68,8.14,9.1),r=1-l(1.17,1.69,8.45,9.05),f="#422633",d="#FFC39A",i=(u,p,k="none",C=1.1)=>`<path d="${u}" fill="${p}" stroke="${k}" stroke-width="${C}"/>`,$=(u,p=f,k=1.15)=>i(u,"none",p,k),c=(u,p,k,C,w="none",M=1)=>`<circle cx="${u}" cy="${p}" r="${k}" fill="${C}" stroke="${w}" stroke-width="${M}"/>`,Q=(u,p,k,C)=>{const w=Math.sin((o-2.6)*3+u*2.05),M=[d,"#DE9A71","#F5B690","#FACC9F","#BF7656"][u],y=["#DF1642","#CC1230","#FA4B44","#EF283F","#B61238"][u],m=["#60352E","#362635","#2D202D","#864030","#40222E"][u],H=u===1||u===4,x=u===1||u===3,S=u===2?c(-7,-4,4.4,m,f,1.32)+c(6,-4,4.5,m,f,1.23):"";return`<g transform="translate(${p} ${k}) scale(${C})">
      ${$("M-3 27 L-3.8 33 H-5.3 M3 27 L4 33 H5.2",f,3.25)}
      ${$("M-3 27 L-3.8 31 M3 27 L4 31",M,1.2)}
      <g transform="rotate(${w*5.4} 0 24)">
      ${S}${H?c(4,-5,5,m,f,1.38):i("M-9 0 Q-12 10 -10 16 Q0 22 10 15 L9 0Z",m,f,1.33)}
      <g transform="rotate(${(x?-12:10)+10*w} ${x?4:-4} 13)">
        ${$(x?"M4 13 L10 15 L13 8":"M-4 13 L-10 12 L-14 6",f,3.65)}
        ${$(x?"M4 13 L10 15 L13 8":"M-4 13 L-10 12 L-14 6",M,1.76)}
      </g>
      ${$(x?"M-4 14 L-9 18 L-5 21":"M4 14 L8 18 L5 21",f,3.12)}
      ${$(x?"M-4 14 L-9 18 L-5 21":"M4 14 L8 18 L5 21",M,1.29)}
      ${i("M-5 12 L0 9 L5 12 L4 19 L10 28 Q0 31 -10 28 L-4 19Z",y,f,1.31)}
      ${$("M-3.6 19 H3.6","#FFD278",1.31)+$("M-3 22 L-5 26 M2 22 L3.2 26","#FF8080",1.2)}
      ${c(0,2,9.35,m,f,1.4)}
      ${i(H?"M-7.6 2 Q-1 1 2 -4 Q4 .5 7.5 1 C9 14 -9 14 -7.6 2Z":"M-7.6 1 Q-6 -4 -3 -4 Q0 0 7.6 2 C8 14 -9 14 -7.6 1Z",M)}
      ${$("M-5 3.7 Q-3.4 1.6 -1.9 3.7 M1.9 3.7 Q3.4 1.6 5 3.7 M-2 6.2 Q0 8.6 2 6.2",f,1.3)}
      ${H?c(-8,6,1.18,"#F5C252"):$("M-8 -1 L-5 -4","#FFB756",1.55)}
      </g></g>`},P=`<g transform="translate(66 ${38.3+.44*Math.sin(o*4)})">
    ${i("M-8 5 Q-2 3 8 5 L10 15 L-10 15Z","#22655F",f,1)}
    ${i("M-7 13 Q-14 10 -13 16 Q-9 20 1 18 Q13 20 13 15 Q13 11 6 13 L0 16Z","#354054",f,1)}
    ${$("M-8 8 Q-12 15 -2 13 M8 8 Q12 15 2 13",f,5)+$("M-8 8 Q-12 15 -2 13 M8 8 Q12 15 2 13","#E7B28B",3.05)}
    <g transform="rotate(${4.2*Math.sin(3*o)}) scale(.346) translate(-57 -40)">${n}</g>
    ${i("M-4 12 Q-3 9 0 10 L0 14 Q-5 16 -4 12 M4 12 Q3 9 0 10 L0 14 Q5 16 4 12Z","#F2B985",f,.83)}
  </g>`,g=(u,p,k)=>`<g transform="translate(${u} ${p+Math.sin(3*o+k)}) rotate(${k*15}) scale(${.54+.08*Math.sin(4.3*o+k)})">
    ${i("M0 5 L-5 .4 C-8 -4 -2.5 -7 0 -3 C2.5 -7 8 -4 5 .4Z","#FA5575","#8B3349",1.32)}
  </g>`;return{dream:`<g stroke-linejoin="round" stroke-linecap="round">
    ${c(8.6,51,1.94*l(1.25,1.7,8.41,8.79),"#FFF6EA","#673F50",l(1.25,1.7,8.41,8.79)*1.16)}
    ${c(12,43.6,2.88*l(1.56,2.04,8.15,8.54),"#FFFCF1","#673F50",l(1.56,2.04,8.15,8.54)*1.36)}
    ${e>.001?`<g opacity="${e}" transform="translate(19 ${37+.5*Math.sin(3*o)}) scale(${e+.047*Math.sin(3.14*e)}) translate(-19 -37)">
      ${i("M18 39 Q7 26 22 18 Q24 7 38 10 Q45 1 56 6 Q65 -1 77 6 Q91 2 97 11 Q112 7 114 21 Q128 31 116 43 Q114 56 96 54 Q90 65 76 59 Q61 63 53 55 Q45 55 41 48 Q23 51 18 39Z","#FFF4E7","#573344",1.96)}
      ${i("M40 44 Q50 46 55 48 Q66 57 80 51 Q103 52 113 41 Q108 55 95 53 Q90 63 76 58 Q59 61 53 54 Q45 54 40 44Z","#FFCFCA")}
      ${Q(2,66,11.7,.625)}${Q(0,46,15.9,.681)}${Q(1,86.7,16.2,.684)}
      ${Q(4,29.4,23.3,.637)}${Q(3,103.3,25.1,.715)}
      ${P}${g(44,42.25,-1)}${g(88,44,1)}
      ${$("M56 19 V22 M54.5 20.5 H57.5 M76 16 V19 M74.5 17.5 H77.5","#E79B28",1.31)}
    </g>`:""}
  </g>`,smile:s,zzz:r}}function F2(t,n,o){const a=(D,F)=>o?F:D,l=n*Math.PI/4,e=D=>`url(#${t}-room-${D})`,s=(D,F,A)=>`<linearGradient id="${t}-room-${D}" x1="0" y1="0" x2="0" y2="1">
    <stop stop-color="${F}"/><stop offset="1" stop-color="${A}"/></linearGradient>`,r=(D,F)=>`<path d="${D}" fill="${F}"/>`,f=(D,F,A=1)=>`<path d="${D}" fill="none" stroke="${F}" stroke-width="${A}"/>`,d=(D,F,A,I,O)=>`<ellipse cx="${D}" cy="${F}" rx="${A}" ry="${I}" fill="${O}"/>`,i=(D,F,A,I,O,X=0)=>`<rect x="${D}" y="${F}" width="${A}" height="${I}" rx="${X}" fill="${O}"/>`,$=(D,F,A,I)=>`<g opacity="${I}">${d(D,F,A,A,e("glow"))}</g>`,c=a("#EBF5F1","#B3CADB"),Q=a("#FFF8E9","#D2AC85"),P=a("#F4E5D0","#BE9679"),g=a("#FFFAED","#E4B993"),h=a("#DFBEA5","#956F62"),u=a("#F1DBBE","#956F61"),p=a("#DBB99D","#6E4E51"),k=a("#B17949","#B47747"),C=a("#80564C","#644146"),w=`<defs>
    ${s("wall",a("#F6DDC5","#5C4758"),a("#F5BE8F","#C08360"))}
    ${s("sky",a("#8AB3D4","#25355E"),a("#FCE5CE","#BA7E7F"))}
    ${s("door",a("#F9E8D1","#997268"),a("#F1D5B3","#CA9065"))}
    ${s("tile",a("#FAC686","#EF9C4E"),a("#E5C7AE","#7B5650"))}
    <radialGradient id="${t}-room-glow">
      <stop stop-color="#FFF9D9" stop-opacity=".97"/><stop offset=".34" stop-color="#FFCE6B" stop-opacity=".6"/>
      <stop offset="1" stop-color="#FFB347" stop-opacity="0"/>
    </radialGradient>
  </defs>`,M=(D,F,A)=>`<g transform="translate(${D} ${F}) scale(${A})">
    ${r("M0 -29 L10 -11 H6 L15 2 H-15 L-7 -11 H-10Z",a("#7FA7AA","#3B5073"))}
    ${r("M0 -29 L6 -18 -3 -21 -7 -17Z",c)}
  </g>`,y=D=>`<g transform="translate(${D?204:78} 0) scale(${D?-1:1} 1)">
    ${r("M0 10 L38 10 Q34 37 16 58 Q22 82 24 122 H0Z",h)}
    ${r("M0 10 H33 Q27 40 13 58 Q15 71 18 85 L20 122 H0Z",P)}
    ${r("M5 10 H18 Q17 39 9 58 Q14 77 13 122 H3 Q4 81 6 58Z",g)}
    ${f("M12 58 Q24 36 25 13 M9 64 Q14 88 15 112",Q,1.8)}
    ${r("M0 55 L17 58 16 62 0 60Z",k)}
    ${f("M1 56 L15 59",g,1)}
  </g>`,m=`
    ${i(83,10,116,104,p,2)}
    ${i(86,13,110,97,e("sky"))}
    ${[[113,34],[128,24],[163,19],[155,52],[173,40],[101,52],[126,60]].map(([D,F],A)=>d(D,F,A%2?.72:1,A%2?.72:1,c)).join("")}
    ${r("M86 72 Q112 63 134 73 T196 68 V111 H86Z",a("#ADC4C6","#5B6584"))}
    ${M(123,85,.75)}${M(176,80,1.44)}${M(182,89,1.07)}${M(101,83,1.24)}
    ${r("M86 85 Q125 77 152 86 Q182 92 196 84 V110 H86Z",c)}
    ${i(139,13,4,95,Q)}${i(86,48,110,3,Q)}${i(78,105,126,7,u,1.8)}
    ${y(!1)}${y(!0)}
    ${r("M86 11 H196 V17 Q143 38 85 17Z",h)}
    ${r("M86 10 H196 V15 Q140 33 86 15Z",P)}
    ${r("M96 12 H186 Q141 26 96 12Z",g)}
    ${f("M76 9 H206",k,2.7)}${d(75,9,2.8,2.8,k)}${d(207,9,2.8,2.8,k)}`,H=(D,F)=>`<g transform="translate(${D} 18)">
    ${i(0,0,28.4,50,e("door"),1.2)}
    ${f("M3 46 V4 H25.4",u,1.4)}
    ${f("M3 46 H25.4 V4",Q,.9)}
    ${i(F?4.8:22,35,1.8,8,k,1)}
  </g>`,x=`
    ${i(213,70,117,36,e("tile"))}
    ${i(212,15,119,56,p,1)}
    ${[0,1,2,3].map(D=>H(213+D*29.2,D%2)).join("")}
    ${i(210,13,123,4,Q,1)}
    ${i(215,70,113,2,a("#FFF7C9","#FFCE77"),1)}
    ${i(205,106,155,40,u)}
    ${i(204,102,156,6,Q,1)}
    ${f("M211 116 H329 M229 109 V139 M293 109 V139",p,1.2)}
    ${i(216,88,12,14,a("#F4E9D7","#CE9E76"),2)}
    ${i(216,86,12,3,k,1)}
    ${i(231,91,10,11,u,2)}${i(231,90,10,2.5,k,1)}
    ${r("M285 95 H315 Q312 103 300 103 Q288 103 285 95Z",a("#7A9993","#575968"))}
    ${d(293,94,4,4,"#D88656")}${d(300,92,4.9,4.5,"#EFB65C")}${d(308,94,4,4,"#D57755")}
  `,S=`
    ${f("M349 93 Q348 74 342 55 M348 85 Q340 67 323 68 M348 87 Q351 61 364 53 M347 73 L349 52",a("#829573","#715B54"),1.6)}
    ${r("M342 61 Q328 60 330 39 Q347 41 342 61 M339 73 Q324 78 316 64 Q331 58 339 73 M349 82 Q354 61 373 67 Q370 84 349 82",a("#629077","#40515A"))}
    ${r("M349 57 Q343 40 356 32 Q365 49 349 57 M353 68 Q350 51 367 49 Q368 66 353 68 M343 83 Q329 89 324 77 Q339 72 343 83",a("#88A76F","#696952"))}
    ${r("M336 87 H360 L357 102 H339Z",a("#CA8564","#8F514A"))}
    ${i(335,85,26,4,a("#DE9E77","#B26D57"),1.4)}
  `,z=`
    ${$(258,34,49,a(.45,.93))}
    ${f("M258 0 V33",C,2.4)}
    ${i(251,-2,14,6,C,1.6)}${i(254,3,8,3,k,.8)}
    ${[[230,16],[248,12],[274,10],[291,22],[282,39],[277,55],[252,52],[237,50],[224,32],[268,26],[244,32],[263,44]].map(([D,F],A)=>{const I=A<9?3.6:2.65;return`${f(`M258 33 L${D} ${F}`,C,1.7)}${f(`M258 33 L${D} ${F}`,k,.75)}
        ${$(D,F,I*3.4,a(.85,1))}${d(D,F,I,I,"#FFF8D6")}${d(D-.8,F-.8,I*.47,I*.47,"#FFFFFF")}`}).join("")}
    ${d(258,33,4.6,4.6,C)}${d(257,32,3.6,3.6,k)}${d(255.8,31.1,1.1,1.1,"#FFD582")}
  `,E=(D,F,A,I)=>`${i(D-1.2,F-A-1.5,2.4,2.3,"#DCAC68",.5)}
    ${d(D,F,A,A,I)}${d(D-A*.32,F-A*.42,A*.29,A*.22,"#FFF2CA")}`,B=(D,F)=>`<g transform="translate(44 ${D}) scale(${F})">
    ${r("M0 -39 Q-9 -21 -22 -14 L-17 -13 Q-21 -6 -32 1 Q-28 3 -20 2 L-23 6 Q-15 7 -8 5 L-10 8 Q0 12 9 7 L7 4 Q11 7 22 6 L20 2 Q26 4 32 1 Q23 -6 19 -12 L23 -12 Q7 -22 0 -39Z",a("#416F62","#294A4C"))}
    ${r("M0 -39 Q-9 -21 -22 -14 L-17 -13 Q-21 -6 -32 1 Q-20 1 -14 -6 L-16 -1 Q-8 -2 -5 -6 L-4 -2 Q3 -1 9 -7 Q13 -3 20 -3 L18 -6 28 -1 Q23 -7 19 -12 L23 -12 Q7 -22 0 -39Z",a("#63916F","#3C6457"))}
  </g>`,Y=`<g transform="translate(44 31)">
    ${r("M-4 0 Q-4 8 -15 13 L-9 13 -9 17 Q0 10 -1 1 M4 0 Q6 9 14 11 L9 12 10 16 Q1 13 1 1Z","#B44242")}
    ${r("M0 -1 C-9 -11 -15 -10 -14 1 Q-14 10 0 2 Q15 11 14 -1 C14 -11 8 -9 0 -1Z","#D84741")}
    ${r("M-11 3 Q-10 -1 -3 1 Q-10 6 -11 3 M11 3 Q9 -1 3 1 Q11 6 11 3","#9D3743")}
    ${f("M-12 -3 Q-11 -8 -6 -4 M5 -2 Q12 -9 12 -2","#F97556",1.3)}
    ${i(-3.1,-3.2,6.2,7,"#EE5746",2)}
  </g>`,V=`
    ${i(37,106,14,41,C)}
    ${i(21,138,46,14,"#AE6C4F",2)}
    ${B(124,1.55)}${B(99,1.22)}${B(75,.97)}${B(55,.76)}${B(39,.6)}
    ${f("M30 43 Q43 55 60 49 M24 68 Q46 61 66 72 M15 90 Q41 111 74 92","#D4AD67",1.3)}
    ${[[32,48,3.5],[55,56,4.2],[37,65,4.7],[64,76,4.35],[25,81,4.5],[48,87,4.3],[30,96,5.2],[64,105,4.5],[18,115,4.4],[43,117,5.4],[79,122,4.7]].map(([D,F,A],I)=>E(D,F,A,["#E77853","#EFC163","#C74744","#F3D6A5"][I%4])).join("")}
    ${[[30,40],[48,45],[59,40],[26,57],[39,54],[60,58],[52,67],[30,73],[67,85],[37,85],[18,94],[56,96],[24,108],[48,107],[72,106],[66,120],[8,124]].map(([D,F],A)=>{const I=.5+.49*Math.cos(l*(2+A%3)+A*2.4);return $(D,F,4+5*I,.6+.4*I)+d(D,F,1.35+I*.65,1.35+I*.65,"#FFF3B9")}).join("")}
    ${Y}
    ${$(44,13,19+Math.cos(l*2)*2,.94)}
    ${r("M44 3 L47 9 54 10 49 15 50 22 44 18.5 38 22 39 15 34 10 41 9Z","#F3AD43")}
    ${r("M44 3 L47 9 54 10 44 13 38 22 39 15 34 10 41 9Z","#FFE889")}
    ${r("M44 5 L44 13 36 10 41 10Z","#FFFAD6")}
  `;return`${w}<g stroke-linejoin="round" stroke-linecap="round">
    ${i(0,0,360,212,e("wall"))}
    ${i(0,0,360,4,a("#FFF2DA","#7C5961"))}
    ${i(0,112,360,100,u)}
    ${m}${x}${S}${z}${V}
  </g>`}function g2(t,n,o){const a=n%8,l=Math.PI*2,e=t+"-shortcake-",s=(k,C)=>{const w=Math.min(1,Math.max(0,(a-k)/(C-k)));return w*w*(3-2*w)},r="#522C30",f="#E72F41",d="#FFF9E5",i=(k,C,w,M,y,m="none",H=1)=>`<ellipse cx="${k}" cy="${C}" rx="${w}" ry="${M}" fill="${y}" stroke="${m}" stroke-width="${H}"/>`,$=(k,C,w="none",M=1)=>`<path d="${k}" fill="${C}" stroke="${w}" stroke-width="${M}"/>`,c=`url(#${e}halo)`,Q=`
    <defs>
      <linearGradient id="${e}cream">
        <stop stop-color="#F4C99C"/><stop offset=".18" stop-color="#FFF1CE"/>
        <stop offset=".45" stop-color="#FFF5DF"/><stop offset=".72" stop-color="#FFE9C2"/><stop offset="1" stop-color="#E8B797"/>
      </linearGradient>
      <radialGradient id="${e}halo">
        <stop stop-color="#FFFA9A" stop-opacity=".9"/><stop offset=".38" stop-color="#FFD444" stop-opacity=".48"/><stop offset="1" stop-color="#FFB23A" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g opacity="${o?.28:.16}">${i(1.4,36,54.7,14.7,"#532F30")}</g>
    ${i(0,33,51.5,15.6,"#BB9187","#4D3539",1.6)}
    ${i(0,31.4,51.5,15.1,"#FFF9E8","#4D3539",1.55)}
    ${i(0,30,47.4,13.3,"#F4D49E","#BA864D",.87)}
    ${i(0,29,45.3,12.8,"#BD826A")}
    ${$("M-42.6 0 V26 C-42.6 45.1 42.6 45.1 42.6 26 V0Z",`url(#${e}cream)`,r,1.88)}
    ${$("M-41.6 .2 C-38.6 19.8 39 19.6 41.6 .2 L41.6 5 C38.6 24.5 -38.6 24.5 -41.6 5Z","#DEAB82")}
    ${$("M-41.5 23 C-35 41.6 36 41.6 41.5 23 L41.5 25 C40.8 43.1 -41.6 43.5 -41.5 25Z","#EDC8A0")}
    ${$("M-42.7 0 C-42.7 -18.7 42.7 -18.7 42.7 0 Q44 5 39 8 Q36 11 31 10.5 Q26.7 15.5 20 13.9 Q14 18 7 15.8 Q0 20 -7 15.8 Q-14 18 -20 13.9 Q-26.7 15.5 -31 10.5 Q-36 11 -39 8 Q-44 5 -42.7 0Z",d,r,1.65)}
    ${$("M-40 3.4 C-29.5 16.5 29.5 16.5 40 3.4","none","#F2D1A8",1.3)}
  `,P=[-35.5,-20,0,20,35.5].map(k=>{const C=Math.sqrt(1-(k/43)**2);return`<g transform="translate(${k} ${11.8+14.3*C}) scale(${.45+.55*C} 1) rotate(${k*.16})">
      ${$("M-5.8 2 Q-5.8 -2 -2.4 -5.3 Q.1 -8 2.8 -4.8 Q6.7 -.5 5.35 3 Q4.8 6.2 0 6.1 Q-5.9 6.1 -5.8 2Z",f,"#992C34",1.05)}
      ${$("M-3.9 3.2 Q-1 -6 1 -3 Q4 .9 3.8 3.4 L1 2.1 Q.1 -.2 -1 2.8Z","#FF8272")}
      ${$("M-3.3 -.7 l.6 -.9 M2.25 .2 l.5 .8 M-1.8 3.2 l.65 .4","none","#FFE3A2",.96)}
    </g>`}).join(""),g=(k,C,w,M)=>`<g transform="translate(${k} ${C}) scale(${w}) rotate(${M})">
    ${i(.65,.45,6.7,1.6,"#E5BD96")}
    ${$("M-5.5 -5.95 L5.7 -5.95 Q6 -3.7 4.2 -1.7 Q2.2 .34 -.2 .13 Q-5.6 .12 -5.5 -5.95Z",f,"#802E34",1.12)}
    ${$("M-4 -3.9 l1 .94 M1.2 -2.2 l.45 -.46","none","#FFE195",.85)}
    ${i(0,-6.4,5.66,3.46,"#FFFAEB","#8B5145",.93)}
    ${i(-1.93,-6.35,.68,.81,r)+i(1.93,-6.35,.68,.81,r)}
    ${$("M-5.36 -8.1 Q-4.9 -11.86 -.56 -14.2 Q2 -15.4 4.5 -11 Q5.5 -9.3 5.44 -8.4 Q.14 -6.5 -5.36 -8.1Z",f,"#822932",1.07)}
    ${$("M-3.42 -9.8 l1.36 -1.51","none","#FFB0A3",1.46)}
    ${i(.17,-14.3,1.65,1.48,"#FFFDF2","#AA6751",.72)}
  </g>`,h=[[-34,-2],[-24,-7],[-10,-10],[18,-9],[31,-3]].map(([k,C])=>g(k,C,.84,k*.28)).join(""),u=[[-29,5],[-15.2,9.2],[0,10.8],[15.2,9.2],[29,5]].map(([k,C])=>g(k,C,1,k*.25)).join(""),p=k=>{const C=k?9:-1,w=k?3.87:3.66,M=k?7.61:7.49,y=s(3.26+.06*k,w-.03)*(1-s(w,w+.14)),m=1-s(w-.16,w)+s(M,M+.22),H=Math.sin(11*l*a/8+2*k)+.44*Math.sin(17*l*a/8-.9*k),x=Math.min(1,Math.max(0,(a-w)/1.3)),S=4*x*(1-x),z=s(M,M+.12)*(1-s(M+.12,M+.37));return`<g transform="translate(${C} -27)">
      ${i(.65,26,4.12,1.05,"#F1C598")}
      ${$("M-1.85 25 V.3 Q0 -.6 1.85 .3 V25Z",k?"#95D3D1":"#FFA195",r,1.27)}
      ${$("M-1.16 5 L1.16 2.7 M-1.16 11 L1.16 8.7 M-1.16 17 L1.16 14.7 M-1.16 23 L1.16 20.7","none","#FFFDE5",1.37)}
      ${$("M-3.86 25.9 Q-4.2 23.1 -1.6 22.7 Q-1.3 20 .94 22.5 Q3.7 22.1 3.6 25 Q1.5 26.9 -3.86 25.9Z",d,"#D8A881",.7)}
      ${$("M0 0 L0 -2.8","none",r,1.13)}
      ${m>.001?`
        <g opacity="${m*(o?.88:.65)}">${i(2*y,-7,15+H,16+H,c)}</g>
        <g transform="translate(0 -2.4) rotate(${63*y+H*3.6}) scale(${m} ${m*(1+.091*H+.24*y)})">
          ${$("M0 1 C-5.72 .14 -2.32 -5.6 .1 -9.1 Q.07 -6.2 2.2 -4.1 C4.36 -.86 2.2 .94 0 1Z","#FFB82F","#D36923",.89)}
          ${$("M0 .35 Q-2.56 -.3 -.3 -5.25 Q3.05 .08 0 .35Z","#FFF9BC")}
        </g>`:""}
      ${S>.004?`<g transform="translate(${x*10} ${-2-17*x}) scale(${.5+.67*x})" opacity="${.87*S}">
        ${$("M0 0 C3 -3 9 -2 5 -7 C2 -12 11 -10 10 -15","none",o?"#FFF7ED":"#9E8182",1.68)}
      </g>`:""}
      ${z>.01?`<g opacity="${z}" transform="translate(0 -8) scale(${1+.26*z})">
        ${$(k?"M5 -2 L7 -3 M4 2 L6 3 M0 -5 V-7":"M-5 -1.6 L-7 -2.8 M-4 2 L-7 3 M-1 -5 L-2 -7","none","#FFDF64",1.54)}
      </g>`:""}
    </g>`};return`<g transform="translate(178 157)" stroke-linecap="round" stroke-linejoin="round">
    ${Q}${P}${h}${p(0)}${p(1)}${u}
  </g>`}function w2(t,n,o,{head:a,defs:l,paint:e,oval:s,line:r,lens:f,ref:d}){const i=n%8,$=i*Math.PI*.25,c="#322331",Q=O1.desk==="dark",P=L=>(L=Math.max(0,Math.min(1,L)),L*L*(3-2*L)),g=(L,b)=>P((i-L)/(b-L)),h=(L,b,R,W)=>g(L,b)-g(R,W),u=(L,b)=>Math.sin(Math.PI*Math.min(1,Math.max(0,(i-L)/b)))**2,p=h(1.68,2.49,4.55,5.33),k=h(3.09,3.41,3.96,4.31),C=u(2.43,.82),w=h(4,4.47,6.25,7.1),M=(L=0)=>u(4.06+L,.6)+.55*u(4.72+L,.59),y=L=>[-1,1].map(b=>`<g transform="scale(${b} 1)">${L(b)}</g>`).join(""),m=(L,b,R=2)=>e(L,b,c,R),H=(L,b,R)=>r(L,c,R+4)+r(L,b,R),x=(L,b,R,W)=>s(L,b,R,W,"#51243625"),S=[{x:26,y:104,z:1.1,angle:10,skin:"#BA7054",hair:"#602F38",light:"#A25142",top:"#519786",accent:"#AFDFBA"},{x:78,y:73,z:.95,angle:-8,skin:"#F6AF78",hair:"#333043",light:"#5D536D",top:"#E7A341",accent:"#FFF0B8"},{x:217,y:63,z:.905,angle:-8,skin:"#90523F",hair:"#30232F",light:"#5F3D43",top:"#9874B7",accent:"#D9BCEB"},{x:268,y:94,z:1.06,angle:-13,skin:"#FFD2A4",hair:"#C27432",light:"#FFB849",top:"#477CA6",accent:"#BDDCE7"},{x:341,y:99,z:1.38,angle:-16,skin:"#DC946E",hair:"#40303A",light:"#6D4843",top:"#355957",accent:"#A5C9B5"}];function z(L){const{x:b,y:R,z:W,angle:i1,skin:h1,hair:T,light:j,top:G,accent:K}=S[L],t1=L<2?1:-1,N=M(L*.044),n1=p*(.66+.11*L),_=Math.sin($*3+L)*1.18+2.5*n1-5.2*N-1.45*w,U=b+t1*3.5*n1,$1=R+_,k1=i>.45+L*1.14&&i<.59+L*1.14||L===1&&!p||L===2&&w>.3||L===3&&N>.2||L===4&&w>.5,p1=p*(t1*1.75)+.47*t1,L1=L===0||L===2?[[0,-19,14],[-13,-18,10],[14,-18,11],[-23,-11,9],[23,-10,9],[-24,2,8],[25,1,8]].map(([B1,x1,b1])=>s(B1,x1,b1,b1,T,T,3)).join("")+s(0,-4,29,24,T)+(L===2?`${s(8,-28,17,12,T,c,2)}${s(16,-34,10,8,T,c,1.6)}${r("M-3 -26 Q11 -32 18 -25","#FCBE4A",3.1)}`:""):L===3?m("M-29 4 Q-34 -26 -7 -29 Q24 -34 28 -8 L30 20 Q35 25 30 27 Q14 33 0 28 Q-19 35 -32 27 Q-26 21 -29 4Z",T):s(0,-6,27,22,T,c,2.3),w1=["M-25 1 Q-34 -11 -23 -18 Q-20 -25 -10 -23 Q5 -35 15 -23 Q33 -21 25 2 L19 5 Q16 -2 17 -8 Q8 -3 2 -9 Q-7 -3 -14 -9 Q-18 -4 -21 5Z","M-25 3 Q-30 -4 -27 -15 L-31 -19 L-19 -22 Q-17 -31 1 -29 Q14 -36 24 -24 L30 -24 L25 -18 Q31 -10 24 4 L21 2 L16 -13 Q12 -5 0 -6 L5 -12 Q-5 -5 -16 -9 L-21 3Z","M-25 4 Q-29 -10 -18 -19 Q4 -36 24 -14 L25 3 L21 0 Q19 -8 11 -11 Q3 -6 -4 -10 Q-13 -5 -16 -9 Q-22 -5 -22 4Z","M-26 9 C-36 -12 -19 -29 -7 -27 Q23 -32 28 -10 L26 10 L22 4 Q20 -8 10 -15 Q4 -6 -5 -6 L-3 -10 Q-20 -5 -19 9 L-25 18Z","M-25 5 Q-32 -4 -25 -12 L-32 -16 L-23 -18 Q-26 -27 -12 -26 Q-6 -33 5 -28 Q17 -35 20 -26 L27 -27 L24 -20 Q32 -18 27 -10 L25 4 L21 4 Q22 -8 14 -10 Q9 -6 0 -8 L4 -14 Q-5 -9 -13 -11 Q-19 -12 -21 2Z"][L],j1=["M-19 -15 Q-15 -19 -9 -17 M0 -20 Q6 -23 10 -18 M16 -17 Q22 -15 21 -11","M-18 -16 Q-11 -23 1 -22 M0 -17 Q8 -20 12 -24","M-17 -13 Q-10 -19 -2 -20 M4 -21 Q14 -22 20 -14","M-20 -11 Q-14 -21 2 -22 M16 -20 Q24 -15 24 -7","M-20 -16 Q-15 -22 -9 -18 M-3 -22 Q3 -24 6 -21 M13 -21 Q18 -22 19 -18"][L],Z1=`<g transform="translate(${t1*1.3} 14) scale(${[.95,1,.7,.84,1.1][L]} ${.68+.4*w+.18*(L%2)})">
      ${p>.78&&L===2?s(0,2,2.3,2.9,"#713735",c,1.5):L===3&&!w?r("M-6 0 Q1 6 6 0",c,2):`
        ${m("M-7 -1 Q0 1 7 -.8 Q5.3 6.6 0 6.5 Q-5.5 6.3 -7 -1Z","#7A3947",1.5)}
        ${e("M-6 -.3 Q0 1.52 6 -.2 Q4.2 2.2 0 2.2 Q-5 2.2 -6 -.3Z","#FFF7DF")}
        ${e("M-3.8 4.4 Q0 2.3 3.8 4.3 Q.3 7.6 -3.8 4.4Z","#FD9183")}`}
    </g>`,z1=`<g transform="translate(${U} ${$1}) rotate(${i1+1.5*Math.sin($*2+L)-t1*3*N}) scale(${W})">
      ${L1}
      ${y(()=>s(23,6,5,6,h1,c,1.85))}
      ${m("M-24 1 Q-24 -22 -1 -22 Q24 -22 24 1 L24 9 C23 32 -22 32 -24 10Z",h1,2.28)}
      ${m(w1,T,1.9)+r(j1,j,2.4)}
      ${L===3?r("M-21 -6 l6 -4 M-20 -2 l8 -5","#FFE694",2.15):L===0?s(-23,10,2.6,2.6,"#FAD55D","#8F4835",1.15):L===2?y(()=>s(24,12,2.9,3.8,"none","#FAD571",1.55)):""}
      <g transform="translate(${t1*1.1} 0)">
      ${[-1,1].map(B1=>`<g transform="translate(${10*B1} 4)">
        ${r(`M-4.5 ${-6.55-N} Q0 ${-8.5-N} 4.4 ${-6.45-N}`,L===3?"#844A30":T,1.89)}
        ${k1?r("M-4 .97 Q-.1 -4.6 4 .97",c,2.35):`
          ${s(0,0,4.72,4.46,"#FFF0D9")}
          ${s(p1,1.25*p,3.26,4,c)}
          ${s(p1-1,-1.55+p,1.08,1.06,"#FFF6DD")}
          ${r("M-4.7 -1.4 Q0 -5.75 4.7 -1.4",c,1.53)}`}
        ${s(B1*5,6.76,4.4,2.03,L===2?"#C37461":"#E88772")}
      </g>`).join("")}
      ${L===4?s(-10,4,9,8.27,"#FFFFFF12","#B45E2C",1.9)+s(10,4,9,8.27,"#FFFFFF12","#B45E2C",1.9)+r("M-1 4 Q0 3 1 4 M-19 3 L-24 2 M19 3 L24 2","#814327",1.7):""}
      ${L===3||L===0?y(()=>r("M13 11 h.3 M16.8 10.4 h.3 M15.1 13.2 h.3","#974A3A",1.34)):""}
      ${r("M0 8 l-1 2 l2 .35","#7A3C37",1.08)}${Z1}
      </g></g>`,y1=`<g transform="translate(${b} ${R+17*W+_*.36}) scale(${W})">
      ${m("M-10 0 Q-26 2 -30 22 L-34 75 H34 L28 21 Q24 2 10 0Z",G)}
      ${e("M-29 20 L-16 24 L-11 72 H-34Z M24 15 L16 28 L14 72 L33 75Z","#32243F29")}
      ${L===4?m("M-20 5 Q-10 -4 16 0 L23 9 Q14 24 -2 17 Q-15 14 -20 5Z",K):r("M-12 6 Q0 17 12 6",K,3.2)}
      ${L===1?r("M-25 24 H25 M-27 31 H27",K,3.3)+r("M-16 29 L-16 57 M17 25 L19 63","#B57031",1.72):L===2?e("M0 15 l2 5 5 .6 -4 4 1 4 -4 -2 -4 2 1 -4 -4 -4 5 -.6Z","#FFDB78")+r("M-17 27 L-19 68 M17 24 L18 57","#66417E",1.5):""}
      </g>`;return{face:z1,torso:y1,atX:U,atY:$1,skin:h1,top:G,accent:K}}const E=S.map((L,b)=>z(b)),B="#FFCA9D",Y="#C08045",V="#FFF5D9",D=143+4.2*p+7.5*k-2*C,F=74.2+4.25*p+4.6*k-3.32*C-4*M(.13)+.67*Math.sin($*3),A=o||M(.12)>.45||u(2.19,.55)>.5,I=`${[-6,18].map((L,b)=>`<g transform="translate(${L} 5)">
     ${r(`M-5 ${-8.2-p} Q-.4 ${-10.3-2*k} 4.2 ${-9+C}`,c,1.93)}
     ${A?r("M-4.4 1.5 Q0 -4 4.2 1.5",c,2.13):`
       ${s(.15,.25,4.86,4.81,"#FFF8E2")}
       <g transform="translate(${.1+p*1.46} ${1.65*p-.44})">
        ${s(0,0,3.47,4.1,d("iris"),c,.85)+s(.1,-.52,2.35,2.68,"#211F25")+s(-1,-1.83,1.13,1.23,"#FFFBED")+s(1.54,1.32,.62,.63,"#FFF5CF")}
       </g>
       ${r("M-4.4 -1.32 Q-.4 -5.68 4.4 -2",c,1.4)}
     `}
   </g>`).join("")}
   ${f(-6,!1)+f(18,!0)+r("M-23 1 L-16 4 M4 4.5 Q6 2.54 9 4.3","#3E4B50",1.89)}
   ${r("M7 8 L9 10 L7 11.5","#BE6B50",1.38)}
   <g transform="translate(${6.9+4.1*k} ${15.81+1.4*p}) scale(${1-.69*k-.42*C} ${1-.35*p})">
    ${m("M-9 -.4 Q0 .9 9 -.8 Q7.24 6.3 0 6.45 Q-7 6.8 -9 -.4Z","#A34C49",1.61)}
    ${e("M-7.8 .15 Q0 1.42 7.8 -.1 Q6 4 0 4 Q-6.6 4 -7.8 .15Z","#FFF9E4")}
   </g>
   ${k>.1?s(11,17.84,2.8*k,3*k,"#5E3133"):""}`,O=`<g transform="translate(${D} ${F}) scale(1.16) rotate(${4.1+7.5*p+4.1*k-5*w+1.4*Math.sin($*2)} 1 20)">${a(I)}</g>`,X=`
    <g transform="translate(${140+3*p} 102) rotate(${4+3*k})">
      ${m("M-13 -8 Q-37 -8 -40 28 L-26 48 L28 47 Q35 17 29 5 L10 -9Z",Y,2.28)}
      ${e("M-30 1 Q-5 11 28 5 L31 18 Q-5 23 -35 12Z M-37 25 Q-4 32 28 31 L28 42 L-30 40Z",V)}
      ${e("M-20 -7 Q-28 5 -18 34 L-10 44 H13 L19 34 Q14 13 19 -5 L7 -11Z","url(#"+t+"-party-plaid)","#713F33",1.13)}
      ${r("M-17 -4 Q-24 5 -16 31 M17 -4 Q10 11 16 33","#F3D996",1.57)}
      ${m("M-12 -7 Q0 8 12 -7 L3 -15Z",B,1.5)}
    </g>`,q=F+36-4*M(.05),e1=D+1,o1=`${x(134,147,40,4)}
    ${H(`M155 119 L156 142 L${e1+4} ${q+3}`,"#E9A674",13.1)}
    ${H(`M113 132 L118 144 L${e1-3} ${q+3}`,B,14)}
    ${m("M123 103 Q104 101 101 124 L104 137 Q114 142 126 135 L125 124Z",Y)}
    ${e("M105 113 Q115 116 123 113 L124 124 Q114 129 102 124Z",V)}
    ${r("M106 135 Q114 139 123 134",V,1.85)}
    <g transform="translate(${e1} ${q}) rotate(${-6+5*p})">
      ${m("M1 4 Q-5 -3 -1 -7 Q5 -12 11 -6 Q15 -2 10 5 L6 7Z","#F3AD77",1.65)}
      ${e("M-11 4 Q-14 -2 -10 -7 Q-7 -11 -4 -8 Q-.9 -12 2 -8 Q6 -9 7 -5 Q10 2 3 6 L-3 8",B,c,1.72)}
      ${r("M-4.6 -8 L-5 -3 M1.6 -7.8 L1.4 -3 M6.7 -5 L6 -1","#BD7257",1.28)}
    </g>`,J=`${e("M-2 138 H362 V216 H-2Z",Q?"#BF9275":"#ECD1AE")}
      ${r("M0 138 H360",Q?"#805150":"#BE8966",2)}
      ${r("M0 141 H360",Q?"#DCB294":"#FFE8C8",2.25)}
      ${Array.from({length:73},(L,b)=>s(3+(b*97+b*b*31)%357,143+(b*43+b*b*7)%69,1.31,.55,"#5F442632")).join("")}`;function s1(L,b,R,W){const{skin:i1,top:h1,accent:T}=E[L],j=p*7+12*w+4*Math.sin($*3+L+b);return`<g transform="translate(${R} ${W}) scale(${b} 1)">
      ${x(0,0,12,3.4)}
      <g transform="rotate(${j})">
        ${H("M-6 -12 L0 -5 L9 -24",h1,14)}
        ${r("M2 -23 L15 -17",T,4.55)}
        ${e("M4 -25 Q3 -30 2 -35 C2 -38 6 -38 8 -32 Q13 -33 20 -38 C23 -40 25 -36 23 -34 Q27 -35 25 -31 Q21 -24 14 -22Z",i1,c,1.91)}
        ${r("M16 -30 L23 -34 M12 -32 L15 -31","#8D503D",1.18)}
      </g>
    </g>`}const c1=`
    ${m("M-10 149 Q-6 120 26 120 Q55 121 57 152 L49 163 Q24 174 -7 166Z",E[0].top)}
    ${e("M-4 134 Q22 147 53 131 L48 142 Q22 159 -6 144Z",E[0].accent)}
    ${m("M238 143 Q240 113 265 112 Q294 109 297 143 L288 150 Q262 155 240 148Z",E[3].top)}
    ${r("M251 122 Q266 136 281 119",E[3].accent,3.5)}
    ${E[0].face}${E[3].face}
    ${e("M6 136 L1 164 Q8 172 17 165 L17 149 M44 138 L51 160 L38 166 L34 150",E[0].top,c,2)}
    ${e("M243 130 L236 145 L247 151 L255 135 M285 126 L293 146 L280 152 L273 133",E[3].top,c,2)}
  `,l1=`${s1(0,-1,13,171)+s1(0,1,49,170)+s1(3,-1,246,153)+s1(3,1,283,157)}`,Q1=`${x(329,170,30,6)}
    ${e("M301 139 Q307 122 338 120 Q356 117 373 137 V221 H291 Q305 187 301 139Z",E[4].top,c,2.4)}
    ${r("M309 131 Q312 142 327 144 L348 134 M322 144 L320 171 M331 143 L337 170",E[4].accent,3)}
    ${r("M325 148 L332 201","#274442",1.7)}
    ${E[4].face}`,a1=`<g opacity="${k}" transform="translate(${D+16} ${F+26}) rotate(18)">
    ${r("M3 -1.2 L10 -1.3 M2 2 L7 3.3","#FFFAE8",1.35)}
  </g>`,v=[[66,36],[200,26],[282,43],[103,54],[306,68],[114,123],[231,107]].map(([L,b],R)=>{const W=u(4.03+R*.135,.92);return W<.01?"":`<g transform="translate(${L} ${b-W*8}) scale(${W})">${e("M0 -8 Q0 -1 6 0 Q0 1 0 8 Q-1 0 -6 0 Q0 -1 0 -8Z","#FFF79A","#C37726",1)}</g>`}).join("");return`${l}
    <defs><clipPath id="${t}-party-frame"><rect width="360" height="212" rx="11"/></clipPath>
      <pattern id="${t}-party-plaid" patternUnits="userSpaceOnUse" width="11" height="11">
         <rect width="11" height="11" fill="#D5A67E"/>
         ${r("M4 0 V11 M0 4 H11","#944552",2.7)}${r("M8 0 V11 M0 8 H11","#F9E4B4",1.6)}
      </pattern></defs>
    <g clip-path="url(#${t}-party-frame)" stroke-linecap="round" stroke-linejoin="round">
      ${F2(t,i,Q)}
      ${[1,2].map(L=>E[L].torso+E[L].face).join("")}${E[3].torso}${E[0].torso}
      ${X}${J}${c1}${O}${o1}${l1}${Q1}${a1}
      ${g2(t,i,Q)}${v}
    </g>`}function y2(t,n,o){const a=(B,Y)=>o?Y:B,l=B=>`url(#${t}-rink-${B})`,e=(B,Y,V,D,F,A=0,I=1)=>`<rect x="${B}" y="${Y}" width="${V}" height="${D}" rx="${A}" fill="${F}" opacity="${I}"/>`,s=(B,Y,V=1)=>`<path d="${B}" fill="${Y}" opacity="${V}"/>`,r=(B,Y,V=1)=>`<path d="${B}" fill="none" stroke="${Y}" stroke-width="${V}"/>`,f=(B,...Y)=>`<linearGradient id="${t}-rink-${B}" x2="0" y2="1">${Y.map((V,D)=>`<stop offset="${D/(Y.length-1)}" stop-color="${V}"/>`).join("")}</linearGradient>`,d=a("#FFFFF7","#E4F6FF"),i=a("#AFACA3","#3A536F"),$=a("#E1DACA","#263C57"),c=a("#E2D5BE","#476685"),Q=a("#8D9EA5","#4C6984"),P=a("#BECFD4","#7B95B2"),g=a("#ECB84B","#C59042"),h=a("#B97569","#A36C72"),u=a("#FFF2C1","#F4D7A2"),p=a("#FCFFFF","#C0E1FF"),k=a("#84BDDB","#548CC2"),C=a("#DE8E8C","#C27687"),w=`<defs>
    ${f("wall",a("#D4CBB9","#314F71"),a("#F9EED7","#657F98"))}
    ${f("glass",a("#DCE5E1","#6185A1"),a("#ADCAD3","#375875"))}
    ${f("board",a("#FFFFFA","#BCD6E9"),a("#E3ECEF","#85A5C1"))}
    ${f("ice",a("#BEDCE9","#486886"),a("#E5F4F8","#6089AC"),a("#CFE6F3","#406181"))}
    ${f("light",a("#FFFEE3","#A6DCFF"),a("#F4F5EE","#4F7190"))}
  </defs>`,M=B=>`<g transform="translate(${B} 0)">
    ${s("M-13 7 H13 L10 14 H-10Z",i)}
    ${s("M-29 8 H29 L16 31 H-16Z",l("light"),.19)}
    ${s("M-12 8 H12 L9 13 H-9Z",d)}
  </g>`,y=`
    ${e(0,0,360,22,$)}
    ${[7,15].map(B=>r(`M0 ${B} H360`,i,.85)).join("")}
    ${[-54,12,78,144,210,276,342,408].map(B=>{const Y=B+(180-B)*.29;return s(`M${B-3} 0 H${B+3} L${Y+2} 21 H${Y-2}Z`,i)}).join("")}
    ${[48,136,224,312].map(M).join("")}
    ${e(0,19,360,4,i)}${e(0,19,360,1.5,c)}
    ${e(0,23,360,43,l("wall"))}
    ${[8,79,150,221,292,353].map(B=>`
      ${e(B,23,4,31,i)}${e(B,23,2,31,c)}
      ${r(`M${B-10} 23 L${B+2} 31 L${B+14} 23`,i,2)}
    `).join("")}
    ${[90,160,231].map(B=>`${e(B,30,51,8,i,1)}
      ${[0,1,2].map(Y=>e(B+1+Y*16.6,31,15.75,6,l("light"))).join("")}`).join("")}
    ${r("M0 42 H360",c,2)}
  `,m=`<g transform="translate(27 25)">
    ${e(0,0,30,17,a("#687680","#455974"),2)}
    ${e(1.5,1.6,27,14,a("#414450","#273044"),1.3)}
    ${r("M7 4 H13 V13 H7 M8 8.5 H13 M17 4 H23 V13 H17Z","#FF766A",1.85)}
  </g>`,H=`
    ${e(307,29,25,50,Q,1.8)}
    ${e(309,31,21,44,a("#879DA3","#344E68"))}
    ${e(312,35,15,14,l("light"),.8)}
    ${e(311,54,7,1.7,d,.5)}
    ${e(310,24,19,3.8,a("#89AC8A","#6D9B85"),.8)}
  `,x=B=>`<g transform="translate(${B} 0)">
    ${e(0,45,25,22,l("glass"))}
    ${s("M2 46 H10 L2 55Z M14 46 H18 L2 62 V58Z",p,.44)}
    ${e(0,44,1.6,22,Q,.5)}
  </g>`,S=`
    ${e(0,44,307,20,l("glass"))}
    ${[7,32,57,82,107,132,157,182,207,232,257,282,332,357].map(x).join("")}
    ${e(0,44,307,1.2,Q)}${e(332,44,28,1.2,Q)}
    ${e(0,64,360,17,l("board"))}
    ${[7,57,107,157,207,257,307,332].map(B=>r(`M${B} 64 V81`,P,.85)).join("")}
    ${e(0,62,307,2.3,h)}${e(332,62,28,2.3,h)}${e(307,62,25,2.3,Q)}${e(325,66,5,1.8,Q,.4)}
    ${e(0,80,360,4,g)}
    ${e(0,80,360,.7,u)}
    ${e(0,83,360,1,a("#C69B56","#956D4A"))}
  `,z=(B,Y,V)=>`<g transform="translate(${B} ${Y}) scale(${V})">
    <ellipse cx="1.5" cy="0" rx="8" ry="1.35" fill="${Q}" opacity=".43"/>
    ${e(-5.8,-2.4,11.6,2.5,a("#D07551","#B46153"),.9)}
    ${s("M-4.4 -2 L-1.1 -13 Q0 -14.6 1.1 -13 L4.4 -2Z",a("#F29955","#E4885C"))}
    ${s("M-2.3 -9 H2.3 L3.1 -6 H-3.1Z",a("#FFFBE1","#F1D2B9"))}
  </g>`,E=`
    ${e(0,84,360,128,l("ice"))}
    ${e(0,84,360,2.6,Q,0,.15)}
    <g opacity=".23">
      ${[14,69,148,215,294,343].map(B=>s(`M${B} 86 h20 L${B+19+(B-180)*.15} 102 H${B-4+(B-180)*.15}Z`,p)).join("")}
    </g>
    <g opacity="${a(.32,.29)}">
      ${s("M75 84 H80 L-17 165 H-35Z M280 84 H285 L395 165 H377Z",k)}
      ${s("M180 84 H183 L195 212 H186Z",C)}
      <ellipse cx="184" cy="131" rx="76" ry="25" fill="none" stroke="${k}" stroke-width="2.25"/>
      <ellipse cx="184" cy="131" rx="7" ry="2.6" fill="${k}"/>
      ${r("M-3 153 C70 149 86 185 -4 190 M363 153 C290 149 274 185 364 190",C,2.2)}
    </g>
    <g opacity=".52">
      ${r("M12 96 h24 M112 99 h22 M196 96 h13 M286 100 h32 M46 112 h17 M232 116 h40 M29 138 h23 M316 129 h19 M83 167 h25 M8 200 h43 M146 205 h24 M264 198 h33 M316 158 h18",p,1.8)}
    </g>
  `;return`${w}<g stroke-linecap="round" stroke-linejoin="round">
    ${y}${m}${H}${S}${E}
    ${z(297,88,.8)}${z(309,90,1)}${z(336,87,.74)}
  </g>`}function Xt(t,n,o,{head:a,defs:l,paint:e,oval:s,line:r,ref:f,lens:d},i=null){const $=i?.action==="idle"||i?.action==="walk",c=i?.action==="idle",Q=i?.action==="jump",P=i?.dir===-1?-1:1,g=2*Math.PI,h=i?Q?1.25*i.progress:0:n%14,u="#2E2531",p="#202033",k="#FFCA9D",C=O1.desk==="dark",w=r1=>Math.min(1,Math.max(0,r1)),M=r1=>w(r1)**2*(3-2*w(r1)),y=(r1,f1,d1)=>r1+(f1-r1)*d1,m=(r1,f1,d1,F1)=>M((h-r1)/(f1-r1))-M((h-d1)/(F1-d1)),H=(r1,f1)=>Math.sin(Math.PI*w((h-r1)/f1))**2,x=r1=>r1<5.4?r1:r1<6.6?6-(6.6-r1)**2/2.4:r1<7.4?6:r1<8.6?6+(r1-7.4)**2/2.4:r1-2,S=r1=>{const f1=g*x(r1)/6;return[180+110*Math.cos(f1),155+34*Math.sin(f1)]},z=[[1.03,1.89,30,1],[4.19,4.83,18,1],[9.02,9.98,33,2],[12.08,12.84,24,1]],[E,B,Y,V]=Q?[.24,.99,32,1]:z.find(([r1,f1])=>h>r1-.65&&h<f1+.85)||[24,25,0,0],D=w((h-E)/(B-E)),F=4*D*(1-D),A=Q?H(0,E):H(E-.5,.5),I=H(B,Q?.26:.56),O=A+.88*I,X=m(5.62,6.47,7.54,8.42),q=m(E-.07,E+.26,B-.19,B+.07)+X,[e1,o1]=S(E),[J,s1]=S(B),[c1,l1]=i?[i.x,i.y]:F>0?[y(e1,J,D),y(o1,s1,D)]:S(h),Q1=i?-P*Math.PI/2:g*x(h)/6,a1=i?P*(c?.48:Math.PI/2-g*D):-Q1-g*(V*D+3*M((h-5.85)/2.3)),v=Math.sin(a1),L=Math.cos(a1),b=v<0?-1:1,R=i?i.scale:.83+.126*(l1-155)/34,W=F*Y*(i?R:1),i1=x(h),h1=Math.sin(i?i.phase:i1*g/1.5),T=(1-q)*(1-O),j=(r1,f1,d1=2.35)=>e(r1,f1,u,d1),G=(r1,f1,d1)=>r(r1,u,d1+4.2)+r(r1,f1,d1),K=1-q,t1=Q?m(B-.13,B+.06,B+.1,1.25):m(B-.16,B+.15,B+.49,B+.9),N=-5*Math.cos(Q1)*K-2*v*A,n1=$?c?-43:-43+1.47*Math.cos(2*i.phase):-44+8.7*O+1.1*h1**2*T,_=$?v*(c?0:1.88):N+v*(3.7*K+6.1*O)-4.03*Math.cos(Q1)*K,U=n1-22.6+1.5*O,$1=_+v*(2.5*K+3.8*O),k1=U-22+1.9*O+(c?.86*Math.sin(2.3*n):0),p1=i?"":Array.from({length:36},(r1,f1)=>{const d1=h-f1*.052,[F1,I1]=S(d1),[A1,E1]=S(d1-.055);return z.some(([P1,N1])=>d1>P1&&d1<N1)?"":`<g opacity="${.52*(1-f1/36)}">${r(`M${F1} ${I1} L${A1} ${E1}`,"#F7FFFF",1.84)}${r(`M${F1} ${I1+.97} L${A1} ${E1+.97}`,"#6594AB",.52)}</g>`}).join(""),u1=`url(#${t}-it-plaid)`;function L1(r1){const f1=r1*b<0,d1=(i.phase+(f1?0:Math.PI))%g,F1=Math.max(0,-Math.sin(d1)),I1=d1<Math.PI?(Math.PI/2-d1)*10:-Math.PI*5*Math.cos(d1-Math.PI),A1=c?r1*11:b*I1,E1=-9-(c?0:9*F1**1.6),P1=c?r1*8:0,N1=A1-P1,Y1=E1-n1,X1=Math.hypot(N1,Y1),R1=c?1:Math.sqrt(Math.max(0,18.26**2-X1**2/4)),W1=(A1+P1)/2+b*R1*Y1/X1,Mt=(E1+n1)/2-b*R1*N1/X1,Ut=`M${P1} ${n1} L${W1} ${Mt} L${A1} ${E1}`;return`${G(Ut,f1?"#C8CCD2":"#A39DA6",12.3)}
     ${r(`M${W1+b*3} ${Mt-2} l${-3*b} 2.3`,"#817D89",1.48)}
     <g transform="translate(${A1} ${E1+8}) scale(${b} 1) rotate(${c?0:22*F1*Math.cos(d1-Math.PI)})">
       ${j("M-7 -11 L4 -11 Q6.5 -7 12 -6 Q16 -5 14 -1 Q11 1 -7 -1Z",f1?"#FFF8E7":"#CCC2B5",2.15)}
       ${e("M-6 -9 H-1 L6 -4 H-6Z","#275348")}
       ${r("M-6 -3 L12 -3","#A4866E",1.3)}
     </g>`}function w1(r1){if($)return L1(r1);const f1=Math.max(0,r1*h1)**2*T,d1=r1>0,F1=d1?0:t1,I1=-Math.max(f1*7,F1*15,d1?X*8:0)-F*(d1?4:0),A1=r1*L*(9-13*q)-v*(f1*19+F1*23)+r1*v*(5-4*q),E1=A1,P1=I1-10,N1=N+r1*L*8.2,Y1=n1,X1=y(N1,E1,.5)+v*(2.85+7.6*O+5.6*f1+F1*4.9)*(1-.8*q)+L*r1*1.98*K,R1=(P1+Y1)*.53,W1=`M${N1} ${Y1} Q${X1} ${R1-4} ${X1} ${R1} L${E1} ${P1}`,Mt=r1*v<0;return`${G(W1,Mt?"#77523F":"#624238",11.4)}
     ${r(`M${N1+1.2} ${Y1+5} L${X1+1.8} ${R1-2} l-3 3.2`,"#916750",1.76)}
     <g transform="translate(${A1} ${I1-1}) scale(${b} 1) rotate(${18*f1+23*F1+8*q})">
       <g transform="scale(${.64+.36*Math.abs(v)} 1)">
          ${r("M-5 -6 v4 M8 -6 v4 M-8 0 H8 Q14 0 14 -4","#263847",2.9)}
          ${r("M-7.8 -.32 H8 Q13 -.32 14 -4","#D7EEF7",1.36)}
          ${j("M-6.7 -15 L4 -15 L7 -10 L11 -8.5 Q15 -8 13 -4.8 Q5 -3.5 -7 -5Z",Mt?"#222535":"#1C1E2C",2.05)}
          ${r("M-5 -13 L3 -13 M3 -11 l3 0 M4 -9 l3 0","#778191",1.05)}
       </g>
     </g>`}const j1=(r1,f1,d1)=>`<g transform="translate(${r1} ${f1}) scale(${d1})">
    ${s(0,0,8,8,"#27395C")}
    ${r("M-7 4 L8 -5","#E04D47",1.27)}
    <text y="1.65" font-family="Arial, sans-serif" font-size="4.5" font-weight="900" text-anchor="middle" fill="#FFF8F1">NASA</text></g>`,Z1=$?`<g transform="translate(${N} ${n1}) scale(${b} 1) rotate(${c?0:4})">
    ${j("M-17 -20 Q-16 -29 -7 -29 H10 Q16 -27 17 -18 L18 2 Q3 6 -18 2Z",u1)}
    ${j(`M${c?1:10} -22 H14 L16 2 L${c?3:11} 3Z`,"#FFF8E7",1.5)}
    ${j("M-14 -21 Q-26 -23 -22 -31 Q-19 -35 -11 -32 L14 -30 Q21 -23 11 -20 Q3 -17 -14 -21Z","#FFF8E7",2)}
    ${r("M-18 -27 Q-14 -24 -8 -25","#D6B993",1.6)}
   </g>`:`<g transform="translate(${N} ${n1}) rotate(${(_-N)*2.08})">
    ${j("M-14 -20 Q-13 -28 1 -28 Q13 -28 16 -20 Q17 -7 18 2 Q4 6 -17 2Z","#E8E6DD")}
    ${e("M-13 -15 Q-9 -8 -7 -2 L13 -3 L16 1 Q0 4 -16 1Z","#C0C2C9")}
    ${r("M-15 -.5 Q-2 2 15 -.6 M-9 -4 L-2 -8 M3 -8 L10 -5","#959DA7",1.29)}
    ${L>0?`${r("M-4 -23 L-3 -12 M3 -22 L4 -15","#A0A5AB",1.44)}${j1(6+v*5,-14,.55)}`:j1(-v*7,-10.9,.95)}
    ${j(`M${-13-2*v} -22 Q${-22-5*v} -30 -10 -32 L12 -30 Q17 -26 12 -21 Q${-2-4*v} ${L<0?-10:-19} ${-13-2*v} -22Z`,"#D4D6D9",1.9)}
   </g>`;function z1(r1){const f1=r1*v<0,d1=_+r1*(5.4+6.1*Math.abs(L)),F1=U+4-r1*v*1.5;if($){const Y1=c?0:Math.cos(i.phase)*(f1?-1:1),X1=d1+(c?r1*5:b*(Y1*7-2.9)),R1=d1+b*(3.2+14*Y1)+r1*(c?4:0),W1=F1+18-6*Y1**2;return G(`M${d1} ${F1} L${X1} ${F1+9} L${R1} ${W1}`,u1,12.55)+s(R1,W1+2.4,5.34,5.48,f1?k:"#DD9777",u,1.94)+r(`M${R1+b*1.6} ${W1+1.25} l${b*1.15} 2`,"#D88968",1.45)}const I1=y(_+r1*(38+3.1*Math.sin(2*Q1)-1.5*O),_+v*10-r1*8,q),A1=y(F1+7.2+5.3*O-8*t1+3*r1*Math.cos(Q1),F1+10+3*r1,q),E1=y((d1+I1)/2,d1+r1*7+v*6,q),P1=y((F1+A1)*.5+2.22,F1+14.3,q),N1=`M${d1} ${F1} Q${E1} ${P1} ${I1} ${A1}`;return`${G(N1,f1?"#EEEBE3":"#C3C7D0",10.4)}
      ${r(`M${d1-1} ${F1-2.3} L${E1-1} ${P1-2.45}`,f1?"#FFF9F0":"#DADEE2",1.57)}
      <g transform="translate(${I1} ${A1}) rotate(${Math.atan2(A1-P1,I1-E1)*180/Math.PI})">
        ${j("M-2 -4 L3 -4 Q13 -3 10 1 Q9 3 4 3 L2 5 Q-1 6 -2 4Z",p,1.74)}
      </g>`}const y1="#222631",B1=a1-.09*K,x1=Math.cos(B1),b1=Math.sin(B1)<0?-1:1,G1=`${j("M-26 0 Q-31 -24 -8 -28 Q17 -34 26 -11 L28 6 Q26 20 12 23 L9 20 Q-13 26 -24 16Z",y1)}
     ${s(-25,5,4,6,k,u,1.74)}${s(25,5,4,6,k,u,1.74)}
     ${j("M-28 6 Q-37 -10 -27 -18 L-32 -18 Q-24 -30 -8 -30 L-11 -33 Q1 -36 14 -30 Q27 -29 31 -14 L28 -15 Q33 0 24 10 L21 5 Q18 18 1 20 L3 17 Q-15 23 -22 12 L-20 10Z",y1,1.94)}
     ${r("M-22 -16 Q-15 -26 0 -26 M-10 -20 Q0 -28 13 -24 Q22 -19 23 -14","#4B4C54",2.4)}
     ${r("M-12 7 Q-5 11 3 3 M6 10 Q12 6 13 2","#343846",1.5)}`,nt=`${j("M-22 -6 C-25 -35 24 -37 26 -8 L27 4 L31 8 L27 11 Q26 28 9 26 Q-20 23 -22 -6Z",k)}
    ${j("M-22 14 C-33 10 -34 -9 -26 -19 L-30 -18 Q-26 -28 -12 -30 L-14 -33 Q12 -39 27 -22 L32 -19 L28 -18 Q34 -11 29 -6 L24 -12 Q22 -8 13 -5 L17 -12 Q12 -7 5 -8 L1 6 L-4 8 L-6 17 L-11 14 L-13 18Z",y1,2.18)}
    ${r("M-24 -14 Q-16 -25 4 -28 M-13 -14 Q-6 -23 9 -24 M15 -24 L22 -18","#4B4D54",2.22)}
    ${s(0,7,5,6.2,k,u,1.76)}
    ${r("M-2 7 Q0 4 1 9","#CB7D57",1.27)}
    ${o?r("M17 6 q4 3 7 0",u,2.3):s(21,5.7,3.7,4.8,u)+s(20,4.2,1,1.34,"white")}
    ${r("M15 -1 Q19 -4 23 -1 M5 3 L14 4","#413537",1.6)}
    ${s(20.7,5.8,7.24,8,"#BCCCE524","#334551",1.88)}
    ${s(14,14,4.1,2.13,"#F59978")}
    ${r("M18 17 Q21 19 24 16","#74402D",1.65)}`,it=(r1,f1,d1)=>`<g transform="translate(${r1} ${f1}) scale(${d1?.68:1} 1)">
    ${r("M-4 -7 Q0 -9.5 5 -7",u,1.8)}
    ${o||I>.85?r("M-4 1 Q1 4 5 1",u,2.06):s(0,0,4.7,5.36,"#FFF2DD")+s(1.72,.48,3.69,4.41,u)+s(.88,-1.07,1.28,1.34,"#FFFFFE")}
    </g>`,Lt=`
    ${e("M-22 -5 C-22 -26 -4 -31 9 -26 Q28 -22 29 -2 L30 8 Q32 17 24 23 Q16 31 2 27 Q-22 23 -22 -5Z",f("face"),u,1.9)}
    ${e("M-20 16 Q-35 7 -29 -11 L-32 -8 Q-33 -19 -22 -25 L-26 -25 Q-16 -34 -5 -32 L-6 -34 Q17 -37 28 -24 Q33 -20 34 -15 L30 -16 Q33 -10 28 -5 Q25 -9 25 -14 Q19 -6 9 -5 Q16 -11 16 -15 Q8 -5 -3 -5 L1 -10 Q-8 -8 -9 4 L-12 5 L-13 13 L-16 12 L-16 17Z",f("fringe"),u,1.86)}
    ${e("M-26 -15 Q-18 -29 6 -30 Q-13 -25 -26 -15 M-17 -13 Q-9 -23 12 -27 Q-3 -20 -17 -13 M13 -29 Q25 -28 28 -18 Q22 -25 13 -29","#575B65")}
    ${r("M-24 -5 Q-21 -16 -11 -19 M-6 -10 Q6 -15 11 -22 M22 -20 Q22 -17 21 -16","#151B27",1.22)}
    ${s(-14,6,5.65,7.12,k,u,1.7)+r("M-16.6 6 Q-15 3 -12.5 6 L-14 8.6","#D67E56",1.6)}
    ${s(1,13.5,5.3,2.4,"#F69374")+s(27,12,2.7,2,"#F39075")}
    ${it(4,4.6,!1)+it(24.3,4.3,!0)}
    ${r("M-13.8 1 L-5 4 M13.2 4 Q15.8 2.4 18.8 4","#3E4B50",1.85)}
    <g transform="translate(.5 -.35) scale(.94 1)">${d(4,!1)}</g>
    <g transform="translate(24.5 -.7) scale(.705 .985)">${d(0,!0)}</g>
    ${r("M16 8 L18.6 10.6 L16 11.9","#B46850",1.29)}
    ${r("M10 17 Q15.3 21.5 22 16","#713C35",1.78)}`,mt=a(`${[-7,17].map((r1,f1)=>`<g transform="translate(${r1} 5)">
   ${r("M-4 -7 Q2 -9 5 -7",u,1.82)}
   ${o||I>.85?r("M-4 2 Q0 -2 4 2",u,2.37):s(0,0,4.7,5.2,"#FFF2DD")+s(1.15,1,3.54,4.13,u)+s(.06,-.14,1.14,1.21,"white")}</g>`).join("")}
   ${r("M-22 2 L-16 3.7 M3 4 Q6 2 8.2 4","#3E4B50",1.73)+d(-7,!1)+d(17,!0)}
   ${r("M5 9 l2 2 l-2 1","#BA7058",1.25)}
   ${r("M1 17 Q6 21 13 16","#754138",1.91)}`),Ct=x1<-.69?G1:x1>.53?mt:i?Lt:nt,ut=`<g transform="translate(${$1} ${k1}) rotate(${v*(4.4+5*O)*K+3*Math.cos(Q1)}) scale(${(x1>.53&&Math.abs(v)<.39?1:b1)*.974} .974)">${Ct}</g>`,_1=v>0?-1:1,Rt=L<-.53?z1(_1)+Z1:Z1+z1(_1);if(i)return`${l}<g stroke-linejoin="round" stroke-linecap="round" transform="translate(${c1} ${l1}) scale(${R})">
   ${s(0,1.7,26-8*F,4.2-F,C?"#0A112154":"#40578037")}
   <g transform="translate(0 ${-F*Y})">${w1(-_1)}${w1(_1)}${z1(-_1)}${Rt}${ut}</g>
 </g>`;const c2=Array.from({length:6},(r1,f1)=>{const d1=w((h-B-f1*.021)/.53);return d1===0||d1===1?"":s((9+d1*(24+f1*3))*Math.sin(Q1),-d1*(1-d1)*(17+f1%3*15),1.52*(1-d1),1.41*(1-d1),"#FFFFFF")}).join("");return`${l}<defs><clipPath id="${t}-arena"><rect width="360" height="212" rx="11"/></clipPath></defs>
    <g clip-path="url(#${t}-arena)" stroke-linecap="round" stroke-linejoin="round">
     ${y2(t,h,C)}${p1}
     <g transform="translate(${c1} ${l1}) scale(${R})">
       ${s(0,2,27-8*F,4.56-F,C?"#222C494B":"#40578037")}
       ${c2}
       <g transform="translate(0 ${-W/R})">${w1(-_1)}${w1(_1)}${z1(-_1)}${Rt}${ut}</g>
     </g>
    </g>`}function m2(t,n){const o=2*Math.PI*n/9.6,a=i=>Math.sin(o*2+i),l=(i,$)=>`<path d="${i}" fill="${$}"/>`,e=(i,$,c)=>`<path d="${i}" fill="none" stroke="${$}" stroke-width="${c}"/>`,s=(i,$,c)=>`<linearGradient id="${t}-island-${i}" x2="0%" y2="100%"><stop stop-color="${$}"/><stop offset="1" stop-color="${c}"/></linearGradient>`,r=(i,$,c,Q)=>`<g transform="translate(${i} ${$}) scale(${Q*c} ${c})">
    <ellipse cx="-19" cy="78" rx="14" ry="2.1" fill="#E5BC7E"/>
    ${l("M-25 78 Q-8 47 -2 0 H2 Q0 45 -15 78Z","#754839")}
    ${l("M-21 76 Q-6 45 -1 2 H1 Q-1 42 -16 76Z","#C78549")}
    ${e("M-4 16l4 1 M-6 26l5 2 M-8 37l5 2 M-11 48l6 2 M-15 60l7 2 M-20 71l8 2","#935432",1.65)}
    <g transform="rotate(${3*a(Q)})">
      ${l("M0 2 Q-10 -31 19 -28 Q9 -22 9 -17 L5 -16 L8 -14 Q3 -9 0 2 M0 1 Q-3 -24 -24 -18 Q-14 -14 -12 -9 L-8 -10 L-10 -7Z","#61AF5A")}
      ${l("M0 2 Q19 -26 36 -7 Q23 -9 21 -6 L17 -8 L17 -5 Q9 -4 0 2 M0 0 Q-25 -18 -37 6 Q-30 2 -20 2 L-16 -2 L-16 2 Q-4 0 0 3Z","#328E57")}
      ${l("M0 0 Q28 -9 29 18 L19 11 L17 6 L16 10 Q6 3 0 3 M0 0 Q-20 -3 -23 22 L-13 13 L-13 9 L-10 11 Q-5 4 0 3 M0 1 Q16 6 9 25 L6 16 L7 11 L5 13Z","#146952")}
      ${e("M1 1 Q14 -2 23 9 M-3 1Q-15 6 -18 13 M2 -2Q20 -14 28 -10","#72B45A",1.46)}
      <circle cx="-3.7" cy="3" r="3.5" fill="#71412A"/><circle cx="2.5" cy="4" r="3.5" fill="#A66436"/>
    </g>
  </g>`,f=`M92 105 Q109 ${111+a(1)} 133 106 T203 107 T265 106 Q281 ${104+a(2)} 310 109`,d=[[99,97],[126,92],[133,101],[249,94],[266,100],[279,94],[293,89],[289,104]].map(([i,$],c)=>e(`M${i+2*a(c)} ${$}h${6+3*a(2*c)}`,"#C9FFF1",1.64)).join("");return`<g stroke-linecap="round" stroke-linejoin="round">
    <defs>${s("sky","#67CEF9","#EFFDDD")}${s("sea","#03A8BF","#66E6CD")}${s("sand","#FFE0A3","#FFF5DA")}</defs>
    <rect x="88" width="225" height="88" fill="url(#${t}-island-sky)"/>
    <circle cx="163" cy="33" r="17" fill="#FFF9CE" opacity=".5"/>
    <circle cx="163" cy="33" r="12.2" fill="#FFF27F"/>
    <g transform="translate(${3*Math.sin(o)} 0)" fill="#FFFDF0" opacity=".85">
      <path d="M198 30 Q203 26 213 26 Q221 15 232 24 Q244 22 249 30Z M125 43Q130 40 136 41Q141 33 150 39Q156 38 162 43Z M112 74Q116 68 129 70Q137 63 147 71L159 74Z"/>
    </g>
    ${l("M238 85L244 74Q252 64 262 75L267 78Q278 60 289 67L293 72L309 63V87Z M93 86V73Q101 69 111 78Q118 74 122 79L132 86Z","#83C8BB")}
    ${l("M255 86L258 81L256 77L258 63L264 60L269 64L270 77L268 82L270 86 M272 86L274 77L278 73L281 76L284 86Z","#477A7D")}
    ${l("M258 77L259 65L264 64L262 73L261 70L260 78 M275 81L276 76L278 76Z","#C3C596")}
    ${l("M255 70Q254 66 257 63Q258 57 261 58Q265 52 268 60Q272 60 270 72L266 67L263 70L262 65L258 68Z M273 79Q273 74 276 74Q279 68 282 76L280 78L277 76Z","#32896C")}
    ${l("M257 65Q258 58 261 59Q265 53 267 61L262 60Z","#73B95A")}
    <rect x="88" y="85" width="225" height="31" fill="url(#${t}-island-sea)"/>
    ${e("M254 87H269 M274 87h10","#168CA2",2)}
    ${d}
    ${l(f+"V180H92Z","url(#"+t+"-island-sand)")}${e(f,"#FFFDF0",3)}
    ${r(128,54,.89,1)}${r(276,49,.92,-1)}
    ${e("M122 127l3 -1 M130 130h1 M261 118l4 1 M276 130l3 -1 M143 153l4 -1 M222 158l2 1 M250 149l3 1","#EEB873",1.65)}
  </g>`}function C2(t,n,o,{head:a,defs:l,paint:e,oval:s,line:r,ref:f,lens:d}){const i=n%9.6,$=i*Math.PI/4.8,c="#352536",Q="#FFCB99",P="#1F7569",g="#FDBB44",h=(J,s1)=>{let c1=Math.min(1,Math.max(0,(i-J)/(s1-J)));return c1*c1*(3-2*c1)},u=h(.45,1.26)-h(8.77,9.38),p=h(1.5,2.42)-h(8.17,8.88),k=h(3,4.3)-h(5.43,6.31),C=h(4,4.53)-h(5.19,5.6),w=h(5.29,5.95)-h(7.35,8.3),M=Math.sin($*4)*1.23+3*C-2.3*w,y=(J,s1,c1=1.9)=>e(J,s1,c,c1),m=(J,s1,c1,l1,Q1)=>`<text x="${J}" y="${s1}" font-family="Avenir Next, Helvetica Neue, sans-serif" font-weight="800" font-size="${c1}" fill="${Q1}" text-anchor="middle">${l1}</text>`,H=`<g transform="translate(0 ${-76*p})">
    <rect x="150" y="48" width="99" height="87" fill="#C9874B"/>
    ${Array.from({length:12},(J,s1)=>r(`M150 ${55+s1*6.5} H249`,"#985934",1.25)).join("")}
    <rect x="170" y="86" width="57" height="17" rx="3" fill="#FFF1CC" stroke="${c}" stroke-width="1.8"/>
    ${m(198.5,97.6,8.5,"OPENING","#84402B")}
  </g>`,x=[145,245].map(J=>`<g transform="translate(${J} 0)">
      <rect x="0" y="47" width="8" height="91" rx="3" stroke="${c}" stroke-width="1.9" fill="#C07B3B"/>
      ${r("M2.6 59 V134","#FFD06D",1.68)+r("M0 73 H8 M0 76 H8 M0 104 H8 M0 107 H8","#774121",1.51)}
    </g>`).join(""),S=`
    ${y("M138 55 Q163 46 183 30 Q198 20 214 30 Q232 47 260 55 L256 61 H142Z","#B67033",2.1)}
    ${Array.from({length:17},(J,s1)=>{const c1=139+s1*7,l1=198+(s1-8)*3.3,Q1=54+(s1%3===0?3:0);return y(`M${l1} 36 L${c1-3} ${Q1} L${c1+1} ${Q1+5} L${c1+5} ${Q1+1} L${l1+4} 36Z`,["#ECA244","#FFCB5E","#FFD986"][s1%3],1.06)}).join("")}
    ${y("M135 42 Q153 47 183 32 Q198 22 213 32 Q242 47 263 42 Q261 53 250 53 Q215 43 198 36 Q172 47 146 53 Q136 51 135 42Z","#AB542C",1.63)}
    <rect x="145" y="26" width="107" height="21" rx="5.5" fill="${P}" stroke="${c}" stroke-width="2.11"/>
    <rect x="147.4" y="28.4" width="102.2" height="16.2" rx="3.4" fill="none" stroke="#FFE097" stroke-width=".87"/>
    ${m(198.5,39.8,8.67,"Ittisak\u2019s Thai Kitchen","#FFF4CF")}
    `,z=`
    <g transform="translate(140 125) rotate(-5)">
      ${s(1,15,15,3.4,"#65393055")}
      ${y("M-10 -8 Q-19 2 -11 12 Q0 20 11 12 Q18 3 10 -8Z","#9DBD30",1.9)}
      ${e("M-13 1 Q-7 15 9 11 Q-9 21 -13 1","#679535")}
      ${r("M-9 -2 Q-11 3 -7 7","#E9EC7E",2.82)}
      ${y("M-10 -8 L-6 -13 Q0 -16 6 -13 L10 -8 Q1 -3 -10 -8Z","#FFF4CC",1.52)}
      ${s(0,-12.5,4,1.38,"#694835")}
      ${r("M1 -12 L-1 -23 L-9 -26","#773C26",3.4)}
      ${r("M1 -12 L-1 -23 L-9 -26","#FF7060",1.95)}
      <g transform="translate(10 -10) rotate(${6*Math.sin($*3)})">
        ${Array.from({length:5},(J,s1)=>`<g transform="rotate(${72*s1})">${s(0,-3.3,2.74,4.4,"#FFF6E9","#9F613A",.88)}</g>`).join("")}
        ${s(0,0,2.65,2.65,"#FFAE17")}
      </g>
    </g>
    <g transform="translate(258 122) rotate(10)">
      ${s(1,16,12,2.67,"#65393055")}
      ${y("M-7 -7 Q-7 -16 -14 -22 Q-8 -23 -4 -18 L-7 -28 Q-1 -26 0 -20 Q1 -31 7 -33 Q7 -26 5 -21 Q10 -25 14 -24 Q8 -17 7 -8Z","#3D9960",1.67)}
      ${r("M-1 -10 L-2 -18 M3 -11 L6 -19","#ACE06A",1.86)}
      ${y("M-11 5 C-13 -6 -9 -13 -1 -13 Q11 -14 11 4 Q11 16 1 16 Q-10 16 -11 5Z","#FEB72E",1.91)}
      ${r("M-10 -2 L5 13 M-7 -9 L9 7 M1 -11 L9 -3 M-9 7 L7 -9 M-5 13 L10 -2 M-9 -3 L-1 -11","#C26B25",1.39)}
      ${r("M-7 -5 L-6 -7 M-8 2 L-7 0 M-2 -4 L-1 -6","#FFE486",1.7)}
    </g>`,E=o||w>.42||C>.55,B=a(`
    ${[-7,17].map(J=>`<g transform="translate(${J} 5)">
      ${r("M-4 -8.7 Q0 -11 4 -8.8",c,1.97)}
      ${E?r("M-4.45 .7 Q0 -4.9 4.35 .7",c,2.3):s(0,0,4.58,5.53,"#FFF8DE")+s(-1.2,1.26,3.74,4.36,c)+s(-2.2,-.6,1.24,1.24,"white")}
    </g>`).join("")}
    ${r("M-23 2 L-17 4 M3 4 Q6 1 8 4","#3E4B50",1.75)+d(-7,!1)+d(17,!0)}
    ${r("M6 9 L8 10 L6 11","#BD6956",1.47)}
    ${C>.35?s(4,17,3.5,3.5,"#75363B",c,1.35):r(`M-2 16 Q6 ${21+3*w} 13 16`,"#793D31",2.17)}`),Y=92+M,V=`
    ${y("M169 131 Q166 110 185 107 H208 Q226 107 228 135Z","#FFF7DE")}
    ${y("M179 110 L188 113 L199 119 L206 110 L213 110 L215 133 H178Z",P)}
    ${r("M177 120 L162 127",c,14)+r("M177 120 L162 127","#FFF0CD",10)}
    ${s(162,125,5.8,5.9,Q,c,1.7)}
    <g transform="translate(192 ${Y}) rotate(${4+5*C-4*w}) scale(.817)">${B}</g>
  `,D=231-5*k,F=124-19*k,A=182+12*k-3*C,I=133-23*k-4.5*C+M*k,O=`
    ${r(`M216 117 Q222 124 225 126 L${D} ${F}`,c,14)}
    ${r(`M216 117 Q222 124 225 126 L${D} ${F}`,"#FFF1D7",10.6)}
    ${[0,1,2].map(J=>{const s1=I+(136-I)*(1-C),c1=A+J*2.3,l1=`M${c1} ${I} Q${c1-4} ${(I+s1)/2} ${c1+1} ${s1}`;return r(l1,"#A76722",2.6)+r(l1,"#FFE58B",1.53)}).join("")}
    ${r(`M${A} ${I} L${D+9} ${F-6} M${A+2} ${I+1.2} L${D+8} ${F+.7}`,"#6C382B",2.36)}
    ${s(D,F,6.2,6.6,Q,c,1.8)}
    ${r(`M${D-5} ${F-1} l4 -1 M${D-5} ${F+2} l4 -1`,"#BF7455",1.2)}`,X=`
    <rect x="133" y="134" width="132" height="16" rx="5" fill="#A25130" stroke="${c}" stroke-width="2"/>
    <rect x="122" y="129" width="154" height="11" rx="4.6" fill="#E8A24E" stroke="${c}" stroke-width="2"/>
    ${s(202,149,51,5,"#6C3C3A44")}
    ${y("M160 133 Q164 151 174 152 L192 152 Q204 149 206 133Z","#F6F6DB")}
    ${r("M165 141 Q182 148 201 141 M173 149 H194","#428C91",2)}
    ${s(183,133,23,6.6,"#FFF5D7",c,1.85)+s(183,134,19.8,4.67,"#DB7B27")}
    ${r("M170 134 Q174 129 181 134 T194 133 M175 136 Q180 133 182 135 T190 135","#FCDC76",1.45)}
    ${s(171,132,3.7,3.2,"#80B854")+r("M191 134 l5 -3","#C8322C",2.76)}
    ${[0,1].map(J=>r(`M${167+J*6} 126 q${-5+2*Math.sin($*4+J)} -4 0 -9 t1 -7`,"#FFF8DDBF",1.7)).join("")}`,q="M105 106 Q87 86 108 65 Q92 29 139 25 Q157 3 186 13 Q220 -4 248 20 Q292 15 288 53 Q317 73 296 101 Q313 131 282 143 Q274 174 239 159 Q206 184 170 163 Q129 178 119 144 Q92 139 105 106Z",e1=wt("doze",!0,t+"-nap",i),o1=`<g opacity="${w}" transform="translate(231 ${81-3*w}) rotate(8) scale(${.7+.2*w})">${y("M0 8 Q-15 -3 -7 -7 Q-3 -9 0 -4 C6 -12 16 -5 0 8Z","#FF5F6D",1.66)}</g>`;return`${l}<g stroke-linecap="round" stroke-linejoin="round">
      <g transform="translate(116 70) scale(-1 1)">${e1}</g>
      ${s(69,62,3.1,3.1,"#FFF7D4",c,1.56)+s(82,54,5.1,5.1,"#FFFCED",c,1.92)}
      <g transform="translate(91 55) scale(${.72+.28*u}) translate(-91 ${-55+1.32*Math.sin($*2)})" opacity="${u}">
        <defs><clipPath id="${t}-island"><path d="${q}"/></clipPath></defs>
        <g clip-path="url(#${t}-island)">${m2(t,i)}</g>
        ${y(q,"none",2.8)}
        ${x}${V}
        <clipPath id="${t}-screen"><rect x="152" y="56" width="94" height="79"/></clipPath>
        <g clip-path="url(#${t}-screen)">${H}</g>
        ${S}${X}${z}${p>.54?O:""}${o1}
      </g></g>`}function Z2(t,n){const o=Math.PI*n/4,a=t+"-volley-",l=p=>Math.sin(o*2+p),e=(p,k,C)=>`<path d="${p}" fill="none" stroke="${k}" stroke-width="${C}"/>`,s=(p,k)=>`<path d="${p}" fill="${k}"/>`,r="#44354B",f="#FFF6C8",d="#FFFBEB",i=(p,k,C)=>`<linearGradient id="${a+p}" x2="0%" y2="100%"><stop stop-color="${k}"/><stop offset="1" stop-color="${C}"/></linearGradient>`,$=Array.from({length:10},(p,k)=>{const C=81+k*2.45,w=53+3.35*l(k*2),M=13-.92*k+2*l(k);return e(`M${w-M} ${C}h${2*M}`,k%3===0?d:"#FFD99D",1.72)}).join(""),c=Array.from({length:9},(p,k)=>{const C=13+k*87%213+3*l(k),w=83+k*109%17;return e(`M${C} ${w}h${5+3*l(k*3.7)}`,f,1.2)}).join(""),Q=`M-2 105 Q23 ${106+l(1)} 44 104 T81 103 Q107 ${107+l(2)} 138 105 T187 104 T232 105`,P=`<g>
    ${s("M13 108 Q28 83 29 46 L33 46 Q34 89 21 108Z","#92525C")}
    ${s("M20 108 Q32 81 32 54 Q35 88 22 110Z","#EE9B63")}
    ${e("M27 66l4 2 M25 77l5 2 M22 87l6 2 M18 97l7 3","#6B4759",1.58)}
    <g transform="translate(31 47) rotate(${1.8*l(.5)})">
    ${s("M0 1 Q-8 -25 -33 -14 Q-23 -15 -21 -10 L-16 -11 L-18 -8 Q-6 -7 0 1 M0 0 Q23 -24 38 0 Q30 -5 26 -4 L23 -8 L23 -5 Q14 -7 0 3Z","#428983")}
    ${s("M0 1 Q-5 -18 10 -26 L8 -19 L12 -20 Q5 -12 0 1 M-1 0 Q12 -23 30 -18 Q20 -15 19 -11 L14 -12 L16 -10 Q6 -8 -1 0Z","#64A27D")}
    ${s("M0 0 Q-29 -11 -35 17 L-25 9 L-22 5 L-22 8 Q-14 4 0 2 M0 0 Q25 -7 27 20 L19 13 L18 8 L16 11 Q8 4 0 2 M0 0 Q-23 2 -14 29 Q-13 21 -8 15 L-8 11 L-6 13 Q-4 6 0 0Z","#275C64")}
    ${e("M1 0 Q15 -4 23 11 M-2 1 Q-13 7 -14 20 M-2 0Q-17 -4 -28 7","#45837A",1.58)}
    </g>
    ${s("M-1 111 L-1 93 Q6 93 7 103 Q9 95 15 96 L12 104 Q22 98 23 108 Q29 103 36 111Z","#467675")}
  </g>`,g=(p,k)=>[152+39*p,70-11*p+(30-6*p)*k].join(" ");let h="";for(let p=1;p<6;p++)h+=e(`M${g(p/6,0)}L${g(p/6,1)}`,r,1);for(let p=1;p<4;p++)h+=e(`M${g(0,p/4)}L${g(1,p/4)}`,r,1);const u=(p,k,C,w)=>`<g transform="translate(${p} ${k})">
    <rect x="${-C/2}" y="0" rx="${C/2}" width="${C}" height="${w}" fill="#E36147" stroke="${r}" stroke-width="1.65"/>
    ${e(`M${C*.18} 3V${w-5}`,"#FFAE68",1.5)}
    ${e(`M${-C*.33} 13H${C*.33} M${-C*.33} 17H${C*.33}`,d,1.9)}
  </g>`;return`<g stroke-linejoin="round" stroke-linecap="round">
    <defs>${i("sky","#EE98A2","#FFE6AA")}${i("sea","#68B3B9","#9BDECE")}${i("sand","#FFD692","#FFF1CA")}</defs>
    <rect width="230" height="80" fill="url(#${a}sky)"/>
    <circle cx="54" cy="72" r="19" fill="#FFF0B8" opacity=".5"/>
    <circle cx="54" cy="72" r="14" fill="#FFFACB"/>
    ${s("M-3 79V64 Q7 61 15 68 Q23 65 32 72 L45 79 M230 79V62 Q219 60 213 69 Q206 64 196 73 L183 79Z","#B78392")}
    ${s("M-2 79V72 Q11 68 24 75 L39 79 M230 79V70 Q217 69 209 74 L196 79Z","#787891")}
    <g fill="#FFF2CE" opacity=".67" transform="translate(${2*Math.sin(o)} 0)">
      <path d="M153 30 Q156 25 161 26 Q167 17 176 23 Q185 21 190 28 L203 30Z M65 48 Q74 46 78 42 Q82 39 88 44 Q95 41 100 47 L110 48Z"/>
    </g>
    ${e("M115 30q4 -1 6 3q1 -5 7 -5 M133 23q3 -1 5 2q1 -3 4 -4","#AE6475",1.36)}
    <rect y="79" width="230" height="30" fill="url(#${a}sea)"/>
    ${$}${c}
    ${s(Q+"V165H-2Z","url(#"+a+"sand)")}${e(Q,d,2.8)}
    ${P}
    ${e("M0 116H230 M152 139L191 116 M1 143H229",d,2.25)}
    ${e("M152 139L191 116 M152 139l23 2 M191 116l17 2","#DA935E",2.54)}
    ${e("M34 126l4 -1 M40 128h1 M62 149l3 1 M133 120l3 1 M176 133l3 -1 M181 135h.8 M111 153l3 -1 M209 110l3 1","#EDB679",1.64)}
    ${u(191,53,5,63)}
    ${s("M152 70L191 59V83L152 100Z","#4D46732A")}${h}
    ${e("M152 100L191 83",r,3.3)}${e("M152 100L191 83",d,1.5)}
    ${e("M152 70L191 59",r,6)}${e("M152 70L191 59",d,3.6)}
    ${u(152,63,7,76)}
    ${s("M145 141Q153 135 161 141Z","#F7CC84")}
  </g>`}function B2(t,n,o){const a=n%8,l=Math.sin(a*Math.PI/2),e="#302332",s="#E6AB80",r=L=>Math.max(0,Math.min(1,L)),f=(L,b)=>r((a-L)/(b-L)),d=L=>L*L*(3-2*L),i=(L,b)=>d(f(L,b)),$=(L,b,R)=>L+(b-L)*R,c=L=>4*L*(1-L),Q=(L,b)=>Math.sin(f(L,b)*Math.PI)**2,P=(L,b,R,W,i1,h1="none",T=1.65)=>`<ellipse cx="${L}" cy="${b}" rx="${R}" ry="${W}" fill="${i1}" stroke="${h1}" stroke-width="${T}"/>`,g=(L,b,R=e,W=1.8)=>`<path d="${L}" fill="${b}" stroke="${R}" stroke-width="${W}"/>`,h=(L,b,R)=>g(L,"none",b,R),u=(L,b,R)=>h(L,e,R+3.5)+h(L,b,R),p=i(4.43,5.1)-i(6.66,7.55),k=i(.25,.93)-i(7.12,7.88),C=`<g transform="translate(0 84)">
    ${P(62,103,56,5.3,v1())}
    <g transform="rotate(-8 21 81)">
      ${g("M7 95 Q3 72 9 58 Q13 50 26 53 Q38 57 34 97 Q28 103 11 100Z","#36445B",e,2.2)}
      ${g("M6 85 Q3 71 13 71 L17 97 H9Z","#4C5F7A",e,1.65)}
      ${h("M7 79 L14 78 M11 58 L14 62","#97AEC3",1.7)}
    </g>
    <!-- His far knee stays up. The near leg runs along the floor. -->
    ${g("M47 84 L66 55 Q73 49 77 57 L82 86 L72 94 L69 74 L60 97Z","#565B65",e,2.45)}
    ${h("M66 61 Q71 55 74 59 L78 74","#7B818A",1.8)}
    <g transform="translate(76 79) rotate(-5)">
      ${g("M-6 -2 L4 -6 Q9 0 13 -1 Q20 -1 18 8 L-4 8Z","#566045",e,2.4)}
      ${h("M-3 5 H18","#D2BC89",2.49)+h("M5 -2 L4 0 M9 0 L8 2","#B7B391",1.55)}
    </g>
    ${g("M31 82 Q46 80 55 85 Q71 81 78 86 L100 88 L98 102 L55 102 Q29 102 31 82Z","#707783",e,2.4)}
    ${h("M49 97 Q67 95 94 98","#4E5561",2.04)+h("M66 87 Q70 86 75 89 M84 90 L89 90","#939AA3",1.97)}
    <g transform="translate(100 95) rotate(17)">
      ${g("M-7 -6 Q-3 -10 0 -16 Q6 -22 11 -18 Q16 -13 11 6 Q7 11 -7 8Z","#717855",e,2.6)}
      ${g("M9 -17 Q15 -15 11 6 Q10 10 5 9 Q10 -3 6 -16Z","#BEAC85",e,1.52)}
      ${h("M-4 -4 L1 -3 M-3 -8 L2 -7 M-2 1 L2 2","#3B3F33",1.57)}
    </g>
    <g transform="rotate(${-.95*l} 47 89)">
      ${g("M23 57 Q13 46 21 42 Q31 38 54 42 Q69 43 59 58 L50 65Z","#843C2A",e,2.25)}
      ${u("M52 58 Q58 65 60 67 L70 59","#90422C",10.5)}
      ${g("M65 56 Q73 51 78 56 Q82 61 76 64 L69 65Z",s,e,1.9)}
      ${h("M73 59 L77 60","#A3614C",1.3)}
      ${g("M21 57 Q36 46 52 51 Q60 54 63 70 L65 89 Q52 95 28 91 L21 73Z","#AD5337",e,2.28)}
      ${g("M28 65 Q38 80 61 83 L64 89 Q48 94 28 89Z","#873D2B","none")}
      ${g("M31 54 L50 51 L52 64 L44 70Z","#FFEDD5","#6D3124",1.4)}
      ${h("M44 67 Q49 77 50 91 M31 89 Q44 92 63 88","#632F23",1.96)}
      ${h("M50 61 L55 70 M35 61 L38 72","#F8CB91",1.46)}
      ${g("M26 58 Q16 59 20 74 Q21 83 28 86 L41 89 L44 78 L33 75 Q31 67 32 65","#B55B3B",e,2.24)}
      ${h("M24 79 Q26 74 31 75 M38 79 L36 86","#813726",1.87)}
      ${g("M43 79 Q48 76 53 80 Q57 85 53 88 Q49 91 40 88Z",s,e,2.04)}
      ${h("M49 86 L52 86","#B3714C",1.24)}
      <g transform="translate(34 ${32+.45*l}) rotate(${-22+l*.9}) scale(.861) translate(-56 -40)">${ht(!0,p<.4)}</g>
    </g>
  </g>`,w=f(3.29,4.13),M=c(w),y=Q(2.88,3.29)+Q(4.13,4.58),m=i(1.36,1.68)-i(2.88,3.13),H=(L,b)=>{let R=L,W=0,i1=0;for(const[h1,T,j]of b){const G=f(h1,T);R=$(R,j,d(G)),W+=7.25*c(G),i1+=c(G)*(21-33*G)}return{x:R,y:W,angle:i1}},x=H(53,[[1.47,1.84,65],[2.18,2.53,81],[2.88,3.1,92]]),S=H(71,[[1.84,2.18,88],[2.53,2.88,108]]),z=62+38*i(1.32,3.21)+10*w,E=1-i(1.44,1.87),B=107.9+6.95*y-28.6*M+.47*(x.y+S.y)+E*2.55,Y=i(4.5,4.86)-i(6.3,6.98),V=i(1.45,2.18)-i(3.71,4.23),D=z+3.6*y-2.8*M+2.9*m+1.4*E,F=B-17+1.5*y-.83*l*(1-M),A=L=>{const b=L<0,R=b?x:S,W=R.x+10*w-(b?10:-1)*M,i1=134.45-R.y-(b?39:31)*M,h1=z+L*6.7,T=B+1,j=W-h1,G=i1-T,K=Math.max(1,Math.hypot(j,G)),N=Math.sqrt(Math.max(0,13.78**2-K*K*.25))*(L*(.35+E*.18+y*.23)*(1-m)*(1-M)+m*.66+M*.94),n1=(W+h1)*.5+G/K*N,_=(i1+T)*.5-j/K*N,U=R.angle+M*(b?62:26),$1=b?"#CB8F6A":s,k1=`M${h1} ${T} Q${n1} ${_-2} ${n1} ${_} L${W} ${i1}`,p1="M-3.92 -2.8 Q-4.7 3 -3.4 4.15 Q-1 4.8 8.9 4.4 C12.88 3.8 11.4 .9 8.45 .38 Q5 -.22 3.32 -3.35Z",u1=`translate(${W} ${i1}) rotate(${U}) scale(${b?.71:.96} 1)`;return`${h(k1,e,10.9)}
      <g transform="${u1}">${g(p1,$1,e,2.03)}</g>
      ${h(k1,$1,7.51)}
      <g transform="${u1}">
        ${g(p1,$1,"none")}
        ${h("M7.4 1.8 L7.9 3.4 M2 -.3 Q3.4 -1.5 4 -.36",b?"#965C48":"#B86D57",.96)}
      </g>`},I=L=>{let b=1;for(;b<L.length-1&&a>L[b][0];)b++;const[R,W,i1]=L[b-1],[h1,T,j]=L[b];return[$(W,T,i(R,h1)),$(i1,j,i(R,h1))]},O=L=>{const b=L>0,[R,W]=I(b?[[0,54,168],[1.65,54,168],[2,40,4],[2.45,77,46],[2.78,49,23],[3.12,91,122],[3.49,-8,-77],[3.7,-49,-65],[3.92,10,25],[4.26,68,18],[4.48,68,40],[4.99,-17,-62],[6.24,-17,-62],[7,54,168]]:[[0,126,12],[1.65,126,12],[2,133,115],[2.45,78,12],[2.78,116,64],[3.1,131,157],[3.48,197,238],[3.72,166,139],[3.99,125,94],[4.32,137,169],[4.48,125,89],[4.99,197,242],[6.24,197,242],[7,126,12]]),i1=$1=>$1*Math.PI/180,h1=b?i(3.34,3.67)-i(3.7,3.96):0,T=D+L*(10+2*h1),j=F+2-4*h1,G=T+Math.cos(i1(R))*10.6,K=j+Math.sin(i1(R))*10.6,t1=G+Math.cos(i1(W))*10.2,N=K+Math.sin(i1(W))*10.2,n1=b&&(a>3.23&&a<4.09||Y>.5),_=b?31*(i(3.61,3.8)-i(3.82,4.06)):0,U=b?s:"#D49370";return`${u(`M${T} ${j} L${G} ${K} L${t1} ${N}`,U,7.9)}
      <g transform="translate(${t1} ${N}) rotate(${W+_}) scale(.78 .88)">
        ${n1?`
          ${g("M-2 -4 Q0 -6 2 -8 Q4 -10 5 -7 L4 -5 L10 -5 Q13 -4 11 -2 Q14 0 11 1 Q11 4 8 4 L3 4 Q0 4 -2 3Z",U,e,1.54)}
          ${h("M6 -2 L11 -2 M6 .6 L10 .6","#A35F46",.91)}`:`
          ${g("M-2 -4 Q0 -7 2 -5 Q8 -6 9 -2 Q10 4 3 4 H-2",U,e,1.68)}
          ${h("M5 -2 L8 -2 M5 1 L8 1","#AC6252",.98)}`}
        ${h("M-4.1 -3.6 V3.6","#FFFCDE",3.5)}
      </g>`},X=`${P(z+1,139,24-7*M,4.4-M,"#85443440")}
    ${A(-1)+A(1)}
    <g transform="translate(${z} ${B})">
      ${g("M-12 -6 H12 L16 7 L4 9 L0 5 L-3 9 L-15 7Z","#293854")}
      ${h("M-10 -3 L-12 5 M10 -3 L12 5","#FFF5DB",1.93)}
    </g>
    
    <g transform="translate(${D} ${F}) rotate(${(z-D)*-2.6})">
      ${g("M-11 -3 Q-1 -10 11 -3 L10 5 L13 18 Q0 22 -13 18 L-10 4Z","#B9412F")}
      ${h("M-10 -2 Q0 8 10 -2 M-11 14 L-10 4 M11 14 L10 4","#FFF0CC",2)}
      ${h("M0 6 H6 L2 15","#FFF7DA",2.5)}
    </g>
    ${O(-1)}${O(1)}
    <g transform="translate(${D+1-4*M} ${F-18}) rotate(${-12*V+7*y+1.3*l}) scale(.61) translate(-56 -40)">
      ${ht(o&&M<.1||Y>.45,Y<.5,-1.5*i(1.46,1.9)+3.2*i(2.54,3.39)-1.7*i(4.35,4.6),-1.23*V+.74*Q(3.99,4.48))}
    </g>
  `,q=f(1.71,3.7),e1=f(3.7,4.26),o1=f(4.26,5.06),J=f(5.06,5.58),s1=-12+151*q+64*e1+23*o1+14*J,c1=81-47*q-32.5*c(q)+95*e1-13*c(e1)-26*c(o1)-10*c(J),l1=Q(3.64,3.98),Q1=`<g transform="translate(${s1} ${c1}) rotate(${455*q+380*e1+218*o1+192*J})">
    ${P(0,0,10,10,"#FFFAEF",e,1.96)}
    ${[0,120,240].map(L=>`<g transform="rotate(${L})">${g("M0 0 Q-1 -5 5 -8.5 Q9 -6 9.7 -2 Q4 -6 0 0Z",L===120?"#F9BF25":"#3071AC",e,.82)}</g>`).join("")}
  </g>
  <g opacity="${l1}" transform="translate(2 10)">${h("M129 20 L122 15 M134 15 L133 8 M145 17 L150 11 M146 32 L152 36 M128 34 L124 40","#FFF9DB",2.8)}</g>`,a1=`<g opacity="${Y}">${[64,162].map((L,b)=>`<g transform="translate(${L} ${63+7*b+2*l})">${g("M0 -8 Q1 -1 6 0 Q0 2 0 8 Q-1 1 -6 0 Q-1 -1 0 -8Z","#FFF8B4","#D8872C",1.45)}</g>`).join("")}</g>`,v="M13 61 Q3 29 38 24 Q49 2 84 10 Q113 -6 139 11 Q177 -1 194 24 Q229 28 219 63 Q239 83 219 107 Q226 133 194 143 Q178 165 141 155 Q111 171 79 155 Q43 167 27 143 Q2 138 10 107 Q-8 85 13 61Z";return`<g stroke-linejoin="round" stroke-linecap="round">
    ${C}
    ${P(64,81,3,3,"#FFFAE7",e,1.5)+P(76,62,5.2,5.2,"#FFF7DC",e,1.95)+P(96,56,7.2,7.2,"#FFFCF0",e,2.2)}
    <g transform="translate(103 ${6+l*.9}) scale(${.75+.25*k})" opacity="${k}">
      <defs><clipPath id="${t}-match"><path d="${v}"/></clipPath></defs>
      <g clip-path="url(#${t}-match)">${Z2(t,a)}${X}${Q1}${a1}</g>
      ${g(v,"none",e,2.8)}
    </g>
  </g>`}const o2={ittisak:{gap:43,edge:48,pace:112},houfu:{gap:54,edge:77,pace:111},sardaar:{gap:61,edge:81,pace:102},husam:{gap:73,edge:74,pace:93},nasser:{gap:69,edge:73,pace:95}};function A2(){return{x:104,y:190,scale:.91,dir:1,phase:0,speed:0,walking:!1,now:0,clock:0,ready:0,target:104,tracker:{},trick:null,drive:0,roll:0}}const H1=(t,n,o)=>Math.min(o,Math.max(n,t));function D2(t,n,o,a=t.speed<4,l){if(t.trick||t.dragging||t.clock+1e-8<t.ready)return!1;const e=o2[n],s=Math.sign(o-t.x)||t.dir,r=Math.min(e.gap,Math.max(32,Math.abs(o-t.x)-59)),f=H1(o-s*r,e.edge,540-e.edge),d=Math.abs(o-t.x)<=98*t.scale||s*(f-t.x)<42,i=t.dir===s?t.speed:0,$=Math.abs(f-t.x),c=n==="houfu"&&!d?l||(Math.random()<.2?"roll":"punch"):null,Q=c==="roll"?.6:7/16,P=n==="sardaar"&&!d?Math.max(1,Math.round($/210)):0,g=n==="sardaar"?.66+(P>1?.42*P:.6):n==="houfu"?Q+H1(($-(c==="roll"?98:0))/335,.375,1.14)+.1875:n==="nasser"?(a?.32:0)+H1($/290+.19,.45,1.6):n==="husam"?H1($/212,.95,1.92):H1($/202,.92,1.92),h=d?.36:Math.min(g,$/(e.pace*1.18));return t.trick={at:t.now,from:t.x,goal:f,near:d,parked:a,duration:h,startSpeed:i,combo:c,lead:Q,typical:g,hops:P},d||(t.dir=s),t.ready=t.clock+2,t.target=d?t.x:o,t.walking=!1,!0}function Ft(t,n,o,a=.18,l=.15,e=t.trick.from,s=t.trick.startSpeed){const r=H1(n/o,0,1),f=t.trick,d=f.goal-e,i=Math.min(.85,s*o/Math.abs(d)),$=(1-.5*a*i)/(1-.5*(a+l)),c=r<a?r*(i+.5*($-i)*r/a):r>1-l?1-.5*$*(1-r)**2/l:$*(r-.5*a)+.5*a*i;t.x=e+d*c}function x2(t,n,o){const a=t.target-t.x,l=Math.sign(a),e=Math.abs(a),s=Math.max(0,Math.min(e-n.gap,l>0?540-n.edge-t.x:t.x-n.edge));e>n.gap+10&&t.speed<4&&(t.dir=l),t.walking=s>(t.walking?.45:10)&&t.dir===l;const r=t.walking?Math.min(n.pace,Math.sqrt(1420*s)):0;t.speed=H1(r,Math.max(0,t.speed-710*o),t.speed+565*o);const f=t.speed*o,d=t.walking?Math.min(s,f):f;t.x=H1(t.x+t.dir*d,n.edge,540-n.edge),t.walking&&d>=s-.45&&(t.speed=0,t.walking=!1)}function E2(t,n,o){!t.dragging||t.trick?(t.now+=n,t.clock+=n*(t.clockRatio||1)):n=0;const a=o2[o],l=t.x,e=t.trick,s={x:t.x,y:190,dir:t.dir,phase:t.phase,scale:t.scale,action:"idle",start:10,wide:!0};if(e){const f=Math.min(t.now-e.at,e.duration),d=f/e.duration;if(e.near)s.bounce=10*t.scale*4*d*(1-d),s.y-=s.bounce;else if(o==="sardaar"){const i=e.duration/e.typical,$=.3*i,c=e.duration-.66*i,Q=H1((f-$)/c,0,1),P=Math.min(e.startSpeed*$*.45,Math.abs(e.goal-e.from)*.15),g=e.from+t.dir*P,h=(e.goal-g)/e.hops,u=Q*e.hops,p=Math.min(e.hops-1,Math.floor(u)),k=u-p,C=k-.44*Math.sin(2*Math.PI*k)/(2*Math.PI);t.x=f<$?e.from+(g-e.from)*(1-(1-f/$)**2):g+h*(p+C),s.height=(e.hops>1?25:40)*4*k*(1-k),s.y-=s.height,s.action=f<$?"meditate":f<$+c?"leap":"gather",s.frame=H1(f<$?f/$:f<$+c?k:(f-$-c)/(.36*i),0,1)}else if(o==="houfu"){const i=e.combo==="roll",$=e.duration/e.typical,c=e.lead*$,Q=.1875*$,P=e.duration-c-Q,g=Math.abs(e.goal-e.from),h=e.startSpeed*c*.5,u=i?Math.min(125,g*.55):Math.min(h,g*.25),p=e.from+t.dir*u;if(f<c){const k=f/c;t.x=e.from+t.dir*(u*k*k*(3-2*k)+2*h*k*(1-k)**2),i?(s.action="roll",s.tuck=k):(s.action=k<.445?"jab":k<.85?"cross":"guard",s.progress=7*k/15,s.travel=0)}else{Ft(t,f-c,P,.22,.25,p,0),s.travel=Math.abs(t.x-p)/.94;const k=H1((f-c-P)/Q,0,1);s.action=k>0?"guard":"dash",s.progress=(7+5*H1((f-c)/P,0,1)+3*k)/15}}else if(o==="nasser"){const i=e.parked?.32*e.duration/e.typical:0;s.start=e.parked?f*e.typical/e.duration:10,Ft(t,f-i,e.duration-i,.26,.24),s.action=f<i?"start":"fast"}else o==="husam"?(Ft(t,f,e.duration),s.action="swim",s.time=d*1.92):(Ft(t,f,e.duration,.21,.18),s.action=d>=1/6&&d<5/6?"jump":"skate",s.progress=H1((d-1/6)*1.5,0,1));f>=e.duration-1e-8&&(t.speed=0,t.trick=null,t.clearAfter&&(t.target=t.x,t.clearAfter=!1))}else x2(t,a,n),t.speed>3&&(s.action="walk");const r=Math.abs(t.x-l);return o==="nasser"&&s.action==="walk"?t.phase+=2*Math.PI*r/(76*.936):o==="sardaar"&&s.action==="walk"?t.phase+=2*Math.PI*r/(76*.94):o!=="nasser"&&s.action!=="jump"&&(t.phase+=r/(s.action==="skate"?15.5:10)),o==="nasser"&&(s.action==="start"||s.action==="fast")&&(t.roll+=r,t.drive+=(Math.min(1,n>0?r/n/162:0)-t.drive)*Math.min(1,n*9),s.start<.48&&(t.drive=Math.max(t.drive,Math.min(1,s.start/.4))),s.drive=t.drive,s.roll=t.roll/.936),o==="nasser"&&s.action!=="start"&&s.action!=="fast"&&(t.drive=0),s.x=t.x,s.phase=t.phase,s.dir=t.dir,s}function b2(t,n,o,a=!1){const l=o==="walk",e=o==="nod",s=n/(2*Math.PI),r=e?Math.sin(Math.PI*s)**2:0,f=e?Math.sin(Math.PI*Math.min(1,Math.max(0,(s-.18)/.43)))**2:0,d=l?1.5*Math.cos(2*n):.5*Math.sin(n),i=l?Math.cos(n):0,$=l?0:Math.sin(n),c=81+d,Q=l?2.3+.65*Math.cos(n-.23):.5*$,P="#2E2320",g="#303440",h="#D5FF49",u=(z,E)=>'<g transform="'+z+'">'+E+"</g>",p=(z,E,B)=>'<path d="'+z+'" fill="none" stroke="'+E+'" stroke-width="'+B+'"/>',k=(z,E,B=P,Y=2.15)=>'<path d="'+z+'" fill="'+E+'" stroke="'+B+'" stroke-width="'+Y+'"/>',C=(z,E)=>'<path d="'+z+'" fill="'+E+'"/>',w=z=>{const E=z?-1:1,B=(s+(z?0:.5))%1,Y=l&&B>.5,V=Y?(B-.5)*2:0,D=26*Math.sin(2*Math.PI*V)*(1-.42*V),F=8*Math.sin(Math.PI*V)**1.45,A=l?E*1.8+76*(.25-B+V*V*(3-2*V)):E*11.2,I=109.5-F,O=E*(l?2.7:9),X=A-O,q=I-c,e1=Math.hypot(X,q),o1=l?Math.sqrt(Math.max(1,17.3**2-e1**2/4)):1.2,J=(A+O)/2+o1*q/e1,s1=(I+c)/2-o1*X/e1,c1="M"+O+" "+c+" L"+J+" "+s1+" L"+A+" "+I;return p(c1,P,18)+p(c1,z?"#385780":"#2D4669",13.7)+p("M"+(J+3.3)+" "+(s1-3)+" l-3 2.3 2.2 1.1",z?"#6489AB":"#4C6E8E",1.6)+u("translate("+A+" "+(119-F)+") rotate("+D+") scale("+(l?1:E)+" 1)",k("M-7 -11.8 L5.4 -11.8 L6.3 -8.6 Q7.1 -7.3 11.4 -6.4 Q15 -5.8 14.3 -1.2 Q14 0 9.5 0 H-5.4 Q-7.6 .1 -7.4 -2.8Z",z?"#32343E":"#232734")+p("M-5 -2.6 H12.5","#838D99",1.57)+p("M-4 -8.3 L3.5 -8.7 M5 -7.1 l1.6 -1.2","#647183",1.27))},M=z=>{const E=z?-1:1,B=E*(l?7:18),Y=64,V=(l?E*i*.67:.12*E)-.15,D=V+(l?.41:.15),F=B+14*Math.sin(V),A=Y+14*Math.cos(V),I=F+12*Math.sin(D),O=A+12*Math.cos(D),X="M"+B+" "+Y+" L"+F+" "+A+" L"+I+" "+O;return p(X,P,16.7)+p(X,z?g:"#282B37",12.6)+u("translate("+B+" "+Y+") rotate("+-V*180/Math.PI+")",p("M-3.2 -1 V5","#505865",2)+p("M-6.9 8 H6.9",z?h:"#A6C34E",2.1))+u("translate("+I+" "+O+") rotate("+-D*180/Math.PI+")",k("M-5.7 -2 Q-7 2 -4.3 5 Q-2 7 2 6 Q6.4 5 5.4 -.7 Q4.4 -5.2 .6 -5.3Z",z?"#E9AC86":"#CE8768",P,1.8)+p("M2.3 1.2 Q4 -1 2.6 -2.7","#B67354",1.37)+k("M-6.8 -8 H6.8 V-4 H-6.8Z","#555A68",P,1.4))},y=u("translate("+(l?-1:1)+" 3) scale(.87) rotate("+(l?8*Math.sin(n-.5):2*$)+" -31 32)",k("M-18 19 C-34 18 -43 31 -38 45 Q-34 58 -21 59 L-9 42Z","#302A2F")+k("M-37 39 C-45 39 -49 43 -49 50 Q-49 56 -53 59 Q-50 60 -47 58 L-48 62 C-41 61 -38 56 -39 51 Q-39 45 -33 45Z","#322A30")+C("M-41 42 Q-46 43 -46 50 Q-46 55 -49 57 Q-44 55 -44 51 Q-44 45 -39 44Z","#625558")+k("M-41.8 38.5 Q-38 36 -34 37 L-30 43 Q-33.6 45 -37 48Z","#161820")),m=l?16+.45*i:4,H=k("M-20 68 Q-20 56 -11 54 H11 Q19 55 20 67 L21.5 83 Q1 89 -21.5 83Z",g)+C("M-18.5 69 L-14.5 80 Q2 83 18 79 L19 82 Q1 86 -19 82Z","#202430")+p("M-18.7 66 Q1 71.2 19 66",h,2.3)+p("M"+m+" 60 v23","#191B25",2.85)+p("M"+m+" 62 v20","#909CAB",1.2)+p("M-12.4 75 L-6.4 79 M17.5 76 L13.9 78","#596170",1.53),x=l?H2(a):t2(t,a,!1,.43*r,{x:l?1.35:.4+.5*Math.cos(n),y:.1+.62*r},0,.76+.21*r,f),S=u("translate("+(l?2.1:1.5)+" "+(2.5+1.9*r+.35*$)+") rotate("+(l?.65*Math.sin(n):3.7*r-.82*$)+" 0 54) scale(.865 .862)",x);return'<g transform="translate(80 0)" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="0" cy="121" rx="28" ry="4.1" fill="#43294254"/>'+w(!1)+w(!0)+u("translate(0 "+d+") rotate("+Q+" 0 81)",y+M(!1)+(l?u("scale(.857 1)",H):H)+M(!0)+S)+"</g>"}function H2(t){const n=(c,Q,P=2.15,g="#2E2320")=>`<path d="${c}" fill="${Q}" stroke="${g}" stroke-width="${P}"/>`,o=(c,Q)=>n(c,Q,0,"none"),a=(c,Q,P)=>n(c,"none",P,Q),l=(c,Q,P,g,h)=>`<ellipse cx="${c}" cy="${Q}" rx="${P}" ry="${g}" fill="${h}"/>`,e=n("M-30 45 C-40 32 -37 12 -21 7 Q-16 3 -9 4 Q0 0 8 4 Q18 3 23 10 Q31 12 29 23 L19 37 L1 52 L-22 52 Q-29 51 -33 45Z","#352F33",2.8),s=n("M-20 27 C-16 12 0 6 16 11 Q29 14 29 29 L29.6 33 Q30 36.5 34.6 39.7 Q35.5 42.1 30 43.3 L29 48 Q30 63 16 64 Q1 66 -8 55 L-20 44Z","#E9AC86")+o("M-6 28 C-3 13 18 7 25 19 L28 34 Q28 37 33 40 L30 42 Q27 42 23 46 Q11 50 -5 39Z","#F2BB95")+a("M29.3 41.2 Q31.4 42.2 33 40.9","#C37955",1.55)+a("M29.7 39.2 L31.9 40.8","#FFE0BA",1.35)+l(6.5,43.6,6.4,2.4,"#E49170"),r=n("M-29 39 Q-37 26 -27 13 Q-19 4 -10 5 Q-2 1 7 5 Q20 3 27 13 Q21 16 14 14 Q6 12 2 19 L-2 25 L-3 38 L-9 39 L-15 47Z","#2E272A",1.5)+a("M-27 21 Q-24 9 -8 9 M-28 28 Q-24 19 -14 18 M-15 15 Q-9 10 -2 10 M-7 7 Q-3 6 2 11 M4 7 Q10 7 13 11 M13 8 Q18 8 20 11","#5D5151",1.9)+o("M-20 32 Q-16 22 -4 19 Q-9 24 -8 29 L-5 26 L-5 38 L-11 41Z","#55474A")+a("M-17 28 Q-13 24 -10 24 M-11 27 L-8.4 32 M-13 30 L-11 35","#8B7C7C",1.4),f=n("M-8 35 Q-5 36 -.5 42 Q4 46 10 46 C16 48 13 54 24 53 Q29 53 30 50 Q32 53 31 57 L32 58 Q31 66 23 68 L22 67 Q10 71 2 66 L2 67.8 Q-8 65 -13 57 L-14 59 Q-20 54 -18 44Z","#342D2F",2.4)+o("M-12 45 Q-10 53 3 56 L-.2 53 Q6 57 11 57 L9 55 Q18 60 27 55 Q26 64 21 63 Q12 68 1 62 L3 64 Q-8 61 -12 45Z","#504649")+a("M-9 48 L-6 53 M-4 54 L-.5 58 M2 57 L6 60 M8 60 L10 62 M13 59 L14 63 M19 60 L19 64 M24 59 L23 62","#857771",1.45)+a("M-4.2 53 L-2.8 55 M5.5 58 L7 59.5 M15.8 61.9 L16.1 64 M22 60.5 L21 62.5","#C8BFB5",.92)+o("M8 43 Q18 46 24 43 Q27 42.4 30.1 43.4 Q32.6 44.6 31.2 46.9 Q29.7 46.1 28.5 46 Q21 48.3 15 46.1Z","#382D30")+a("M17.7 47.9 Q21.3 51.1 28.9 48.6","#672F2B",1.74),d=a("M9.4 26.7 Q16 20.2 24 25.4","#392C2C",3.2)+a("M11 24.6 Q17 21.9 22.3 24.1","#75625B",1.16)+(t?a("M10.4 33.4 Q17.1 36.7 23 32.7","#392C2C",2.28):o("M9.9 33.5 Q17.3 25.7 24.2 33.1 Q18.6 40.8 9.9 33.5Z","#FFF1D8")+l(19.6,33.4,3.69,3.72,"#614231")+l(20.2,33.5,2.54,2.97,"#281F22")+l(20.6,31.95,1.14,1.14,"#FFF9F1")+a("M9.9 33.2 Q16.5 26.2 24 32.7","#352827",2.03)),i=n("M-7 34 C-8 28 -19 29 -19 36 Q-17 46 -8 44 L-6 40","#DF9A76",2.05)+a("M-14.7 36 Q-12 31.7 -9 36.6 L-11.4 39","#AC6148",1.52),$=n("M27.2 29.1 L32.4 28.6 Q34 28.6 32.9 35.1 L30.4 37","#C1DDDB33",1.65,"#72615B")+a("M-11.5 30.7 L7.7 32.2 M27.3 31.6 L30.6 30.7","#493F42",2.17)+n("M6.2 29.5 Q16.3 27 27.7 29.1 Q29.4 30.9 27.4 37 Q26.8 41.6 20.9 41.8 H14.8 Q9.6 41.4 8.1 37.4 L6.2 29.5Z","#B6D6D925",1.54,"#72615B")+a("M-7.9 30.2 L3 31.1 M8.4 29.8 L15.6 28.9 M24.1 40 Q26 39.6 26.9 36.6","#FFEED1",.94)+o("M12 30 L16.7 29.6 L12.5 36.3 L9.8 35.7Z","#FFFFFF50");return e+s+r+i+f+d+$}function v2(t,n,o,a){if(a.action!=="start"&&a.action!=="fast"){const e=a.action==="walk"?a.phase:n*Math.PI/1.6,s=b2(t,e,a.action,o);return`<g transform="translate(${a.x} ${a.y}) scale(${a.dir*.936} .936) translate(-80 -119)">${s}</g>`}const l=e2(t,n,o,a);return`<g transform="translate(${a.x} ${a.y}) scale(${-a.dir*.936} .936) translate(-74 -118)">${l}</g>`}function j2(t,n,o=!1){const a=2*Math.PI,l="#2E2327",e="#E5B28C",s="#66C7D8",r=Math.PI/180,f=Math.sin,d=Math.cos,i=(n/a%1+1)%1,$=Math.max(0,-f(n))**2,c=(w,M,y=2.5,m=l)=>`<path d="${w}" fill="${M}" stroke="${m}" stroke-width="${y}"/>`,Q=(w,M,y=2)=>c(w,"none",y,M),P=f(n*2)*1.6,g=(w,M)=>{const y=[[0,-2,5],[.12,13,40],[.27,56,118],[.41,140,148],[.5,177,168],[.6,222,136],[.68,247,112],[.76,301,70],[.87,334,29],[.95,353,8],[1,358,5]];let m=1;for(;w>y[m][0];)m++;const H=y[m-1],x=y[m],S=(w-H[0])/(x[0]-H[0]),z=J=>(H[J]+(x[J]-H[J])*S)*r,E=z(1),B=z(2),Y=M?95:99,V=(M?85:83)+P,D=1-.3*Math.max(0,f(w*a))**2,F=Y+18.8*d(E)*D,A=V+17.2*f(E)*D,I=F+16.5*d(B)*D,O=A+15.4*f(B)*D,X=M?e:"#BD805E",q=B*.86,e1=`M${Y} ${V}L${F} ${A}L${I} ${O}`,o1=`M${I} ${O}l${6*d(q)} ${6*f(q)}`;return Q(e1,l,13.2)+Q(o1,l,10.1)+Q(e1,X,8.45)+Q(o1,X,5.6)+(M?Q(`M${Y+1} ${V} L${Y+5*d(E)} ${V+5*f(E)}`,e,10)+Q(`M${F} ${A-2}l${4.6*d(B)} ${4.6*f(B)}`,"#FFD1A3",1.55):"")},h=(w,M)=>{const y=f(w),m=91+y*4,H=89+10*f(w-.62),x=`M54 91 Q44 ${m-.8} 36 ${m} L21 ${H} l-7 ${1.7+y*3}`;return Q(x,l,12.6)+Q(x,M?e:"#CB8D6C",8.1)+Q(`M21 ${H+1.2}l-6 ${1.8+y*3}`,M?"#F0B789":"#CD9375",7)},u=(w,M,y,m,H)=>{const x=(i*2+m)%1;return`<g transform="translate(${w+y*15*x} ${M-H*4*x*(1-x)}) rotate(${y*32})" opacity="${Math.sin(Math.PI*x)**.65}">${c("M0 -6 Q-6 3 0 4 Q6 3 0 -6Z","#E7FDFD",1.5,"#388FAA")}<circle cx="6" cy="-5" r="1.6" fill="#76D6E6" stroke="none"/></g>`},p="M5 94 Q13 101 24 94 T46 94 T68 94 T90 94 T112 94 T134 94 Q148 102 155 93",k="M5 94 Q10 113 41 113 Q80 123 128 114 Q151 112 155 93",C=`<g transform="translate(111 ${67+P-6*$}) rotate(${27-39*$}) scale(.786) translate(-58 -42)">
                      <path d="M40 34 C41 17 67 14 78 23 Q84 29 83 41 L88.6 48 Q90 50 84 51 Q85 68 71 69 Q44 69 39 51 Z" fill="#E5B28C" stroke-width="3.2"/>
                      <path d="M40 46 L53 40 Q59 55 72 54 Q77 51 84 53 Q86 69 71 70 Q46 68 40 54Z" fill="#29242A" stroke-width="2.6"/>
                      <path d="M72 58 Q77 60 82 57" stroke="#DD9D7E" stroke-width="2.3" fill="none"/>
                      <path d="M68 38 Q74 34 80 37" stroke-width="3.7" fill="none"/>
                      ${o?'<path d="M71 46 Q75 48 79 45" stroke-width="2.8" fill="none"/>':'<ellipse cx="76" cy="45" rx="3.2" ry="3.7" fill="#2E2320" stroke="none"/><circle cx="77" cy="44" r="1" fill="#FFF8DE" stroke="none"/>'}
                      <path d="M33 56 Q26 45 29 29 Q32 12 48 10 Q57 6 65 10 Q81 9 87 21 L84 32 Q80 31 78 24 C73 29 63 31 57 32 Q53 34 53 46 L45 46 L41 59Z" fill="#262225" stroke-width="3.5"/>
                      <path d="M35 30 Q44 12 71 14 Q63 17 54 23 Q57 19 57 18 Q44 26 35 30Z" fill="#444047" stroke="none"/>
                      <ellipse cx="47.5" cy="46.3" rx="6" ry="7.1" fill="#DFA87F" stroke-width="2.8"/>
                    </g>`;return`<g stroke="${l}" stroke-linejoin="round" stroke-linecap="round">
  <defs><clipPath id="${t}-water"><path d="M2 3H158V94Q151 114 128 116Q80 125 41 115Q10 115 2 94Z"/></clipPath></defs>
  <ellipse cx="81" cy="105" rx="74" ry="13" stroke="none" fill="#4797B0" opacity=".26"/>
  ${c("M6 95 Q15 80 31 89 Q42 75 58 88 Q90 82 117 86 Q143 82 154 97Z","#ABE6EA",1.7,"#469EB9")}
  <g clip-path="url(#${t}-water)">
   ${g((i+.5)%1,!1)}${h(n*2+Math.PI,!1)}
   ${c(`M53 84 Q68 84 81 ${76+P} Q93 ${70+P} 105 81 L102 96 Q87 106 57 102Z`,e)}
   ${h(n*2,!0)}
   ${c("M43 81 Q57 78 66 82 L68 103 Q57 107 41 100Z","#F3F2ED")}
   ${Q("M48 82 L46 100 M54 82 L53 102 M60 83 L60 102","#A1B8D0",1.5)}
   ${Q("M64 82 L66 102","#47526A",2.8)}
   ${C}${g(i,!0)}
  </g>
  ${c(p+" Q151 112 128 114 Q80 123 41 113 Q10 113 5 94Z",s,0,"none").replace("<path ",'<path opacity=".74" ')}
  ${Q(k,"#30809C",1.8)}${Q(p,"#317992",4)}${Q(p,"#E4FCFD",2.3)}
  ${Q(`M${19+f(n)*4} 104 q9 3 21 0 M53 109 q12 3 27 -1 M95 102 q12 5 29 0 M126 109 l7 -1`,"#DBFEFF",2.6)}
  ${u(22,89,-1,.13,17)}${u(35,91,-1,.32,11)}${u(132,95,1,.12,18)}
 </g>`}function I2(t,n,o,a){const l="#302332",e="#E7B289",s="#CD8B68",r="#A7ABB4",f="#818792",d="#F6FAF9",i="#A8CCD9",$="#FFFBED",c="#BB5E53",Q="#518778",P="#47688D",g=n,h=Math.cos(g),u=Math.sin(g),p=.5-.5*h,k=(F,A,I=2.35,O=l)=>`<path d="${F}" fill="${A}" stroke="${O}" stroke-width="${I}"/>`,C=(F,A,I=1.5)=>k(F,"none",I,A),w=(F,A,I)=>C(F,l,I+4.6)+C(F,A,I),M=(F,A)=>`<g transform="${F}">${A}</g>`,y=F=>`<g stroke-linecap="round" stroke-linejoin="round">${F}</g>`,m=(F,A,I,O=1,X=!0)=>M(`translate(${F} ${A}) rotate(${I}) scale(${O} 1)`,k("M-6 -3 Q-4 -1 0 -2 L4 -4 Q8 0 12 0 Q16 1 14 5 Q6 7 -6 5 Q-7 2 -6 -3Z",X?"#282831":"#23222A",2.05)+C("M-4 3 Q6 5 13 3",X?"#737984":"#535962",1.5)+C("M3 -1 L0 1 M6 .4 L5 1.5","#B2B5B9",1.1)),H=(F,A,I,O=30,X=1)=>M(`translate(${F} ${A}) rotate(${I}) scale(${X} ${O/30})`,k("M-5 2 Q-1 -3 6 0 Q4 11 7 27 Q1 30 -6 29 Q-8 17 -5 2Z",$,2.05)+C("M-4 5L4 4",P,3.2)+C("M-5 11L4 10",Q,3.1)+C("M-5 17L4 16",c,3.8)+C("M-5 23L5 22",P,2.6)+C("M-4 30V31 M0 30V31 M4 29V30","#AB9F8D",1.12)),x=(F,A,I,O=1,X=e)=>M(`translate(${F} ${A}) rotate(${I}) scale(${O} 1)`,k("M-5 -2 Q-4 -6 2 -5 Q7 -4 6 2 Q5 7 -2 6 Q-7 5 -5 -2Z",X,1.94)+C("M-4 0 Q-1 -1 -1 2 M3 3L5 2","#A86149",1.22)),S=(F,A,I,O,X,q)=>M(`translate(${F} ${A}) rotate(${I}) scale(${O}) translate(-56 -40)`,ht(X,q));if(o==="sleep")return y(w("M57 88 Q40 73 35 81 L15 91",s,10.6)+m(15,91,74,-1,!1)+k("M61 79 Q45 70 34 75 L31 90 L57 99Z","#DCE6E9")+C("M39 75 L36 91 M46 76 L43 93",i)+w("M56 98 L40 104 L26 110",e,11.5)+m(26,110,67,-1)+k("M58 83 Q43 84 34 94 L39 111 Q46 113 61 109 L70 97Z",d)+C("M39 92 L44 110 M45 89L51 110 M51 87L57 108",i)+M(`rotate(${1.5*p} 55 105)`,k("M55 79 Q70 70 89 73 Q99 76 101 95 L99 107 Q76 118 58 112 Q51 101 55 79Z",r)+k("M56 102 Q69 108 90 104 L88 110 Q75 114 60 111Z",f,0)+C("M59 84Q57 92 61 107 M65 97L69 99",f,1.9)+w("M89 103 Q96 114 119 109",s,9.8)+x(121,109,-65,-1,s)+S(119,83-.45*p,69+1.4*p,.95,!0,!0)+w("M80 94 Q66 108 77 112 L99 110",e,9.9)+k("M84 99 Q91 88 79 85 Q69 83 64 99 L77 105Z",r)+C("M67 97L77 102",f,1.7)+x(100,110,-63,-1)));if(o==="walk"){const F=87-1.95*u*u,A=X=>{const q=((g/(Math.PI*2)+(X?0:.5))%1+1)%1,e1=q>.5?(q-.5)*2:0,o1=Math.sin(e1*Math.PI),J=o1*(12+19*Math.cos(e1*Math.PI)),s1=q<=.5?14-56*q:-14+28*e1*e1*(3-2*e1)-2*Math.sin(e1*2*Math.PI),c1=80+s1,l1=112-10.5*o1,Q1=l1-F,a1=Math.hypot(s1,Q1),v=Math.sqrt(Math.max(0,14.4*14.4-.25*a1*a1))/a1,L=80+.5*s1+Q1*v,b=F+.5*Q1-s1*v,R=Math.atan2(80-L,b-F)*180/Math.PI;return w(`M80 ${F} L${L} ${b} L${c1} ${l1}`,X?e:s,9.5)+m(c1,l1,J,1,X)+M(`translate(80 ${F}) rotate(${R})`,k("M-11 -3 Q-1 -7 9 -4 L10 13 Q2 16 -8 14Z",X?d:"#D5DFE3",2.22)+C("M-6 -1L-4 13 M0 -1L1 14 M6 -1L7 13",X?i:"#9BB9C7",1.66))},I=X=>{const q=(X?-1:1)*h,e1=X?79:91,o1=F-20,J=e1+q*9-2,s1=o1+14-2*q*q,c1=e1+5+14*q,l1=s1+10-5*q,Q1=`M${e1} ${o1} Q${J-1} ${s1-1} ${J} ${s1} L${c1} ${l1}`;return w(Q1,X?e:s,9)+x(c1,l1,-35*q,1,X?e:s)+M(`translate(${e1} ${o1}) rotate(${-32*q+6})`,k("M-7 11 Q-11 -5 -1 -6 Q9 -6 8 11Z",X?r:f,2.25)+C("M-5 8L6 8",f,1.4))},O=`<g stroke="${l}"><path d="M40 34 C41 17 67 14 78 23 Q84 29 83 41 L88.6 48 Q90 50 84 51 Q85 68 71 69 Q44 69 39 51 Z" fill="#E5B28C" stroke-width="3.2"/>
<path d="M40 46 L53 40 Q59 55 72 54 Q77 51 84 53 Q86 69 71 70 Q46 68 40 54Z" fill="#29242A" stroke-width="2.6"/>
<path d="M72 58 Q77 60 82 57" stroke="#DD9D7E" stroke-width="2.3" fill="none"/>
<path d="M68 38 Q74 34 80 37" stroke-width="3.7" fill="none"/>
${a?'<path d="M71 46 Q75 48 79 45" stroke-width="2.8" fill="none"/>':'<ellipse cx="76" cy="45" rx="3.2" ry="3.7" fill="#2E2320" stroke="none"/><circle cx="77" cy="44" r="1" fill="#FFF8DE" stroke="none"/>'}
<path d="M33 56 Q26 45 29 29 Q32 12 48 10 Q57 6 65 10 Q81 9 87 21 L84 32 Q80 31 78 24 C73 29 63 31 57 32 Q53 34 53 46 L45 46 L41 59Z" fill="#262225" stroke-width="3.5"/>
<path d="M35 30 Q44 12 71 14 Q63 17 54 23 Q57 19 57 18 Q44 26 35 30Z" fill="#444047" stroke="none"/>
<ellipse cx="47.5" cy="46.3" rx="6" ry="7.1" fill="#DFA87F" stroke-width="2.8"/>
</g>`;return y(A(!1)+A(!0)+I(!1)+M(`translate(80 ${F}) rotate(6)`,k("M-13 1 Q-18 -15 -10 -23 Q1 -34 13 -23 Q19 -13 15 2 Q1 5 -13 1Z",r)+C("M-11 -2Q1 2 14 -1",f,1.63)+H(-12,-26,14+4*u,28,-1)+H(14,-27,-4+6*u,25))+I(!0)+M(`translate(85 ${F-50+.68*h}) rotate(${1.8*u}) translate(-57 -39)`,O))}const z=o==="happy",E=z?-1.5*p:-.72*p,B=F=>[-1,1].map(A=>M(`translate(80 0) scale(${A} 1)`,F(A))).join(""),Y=B(()=>w("M10 93L13 112",e,10)+m(13,112,0))+k("M60 83H100L102 101L84 103L80 95L76 103L58 101Z",d)+C("M63 88L62 100 M69 89L68 101 M75 89L74 101 M85 89L86 101 M91 89L92 101 M97 88L98 100",i,1.6),V=52-4*p,D=B(F=>z?w(`M20 68 L36 66 L42 ${V}`,e,10)+k("M18 59 Q26 56 32 60 L30 74 L19 77Z",r)+H(44,V,-18+F*u*4,22)+x(42,V,-10):w("M19 67 Q31 73 29 87",e,10)+k("M19 59 Q33 60 34 76 L21 80Z",r)+x(29,88,0));return y(Y+M(`translate(0 ${E})`,(z?w(`M38 ${V} Q80 72 122 ${V}`,$,11)+C(`M38 ${V-2.5} Q80 69 122 ${V-2.5}`,Q,2.1)+C(`M38 ${V+2} Q80 74 122 ${V+2}`,c,2.1):"")+D+k("M59 65 Q63 55 80 56 Q98 56 101 65 L101 88 Q80 92 59 88Z",r)+C("M61 85Q80 88 98 85 M68 65 Q80 80 92 65",f,1.9)+(z?"":B(F=>H(16,58,-3+F*u,28)))+S(80,38.5+.2*E,z?3*u:1.3*u,.97,a,!z)))}function P2(t,n,o,a){const l=a.action==="swim",e=a.time,s=(e-.08)/.88*2*Math.PI,r=l?Math.max(0,1-Math.min(e,1.92-e)/.24):0,f=r?Array.from({length:7},(i,$)=>{const c=($-3)*.44,Q=108-Math.cos(c)*56*Math.sin(r*Math.PI);return`<path transform="translate(${80+Math.sin(c)*62} ${Q}) rotate(${c*54})" d="M0 -9 Q-9 6 0 6 Q9 6 0 -9Z" stroke="#449CB5" stroke-width="1.6" fill="#C4F6FC" opacity="${Math.sin(r*Math.PI)}"/>`}).join(""):"",d=l&&e>.08&&e<1.84?j2(t,s,o):I2(t,a.action==="walk"?a.phase:n*1.65,a.action==="walk"?"walk":"idle",o);return`<g transform="translate(${a.x} ${a.y}) scale(${a.dir*.93} .93) translate(-80 -119)">${d}${f}</g>`}function s2(t,n,o,a,l=0){const e=o==="walk"||o==="run",s=o==="run",r="#30231E",f="#302722",d=(F,A)=>`<g transform="${F}">${A}</g>`,i=(F,A,I=2.15,O=r)=>`<path d="${F}" fill="${A}" stroke="${O}" stroke-width="${I}"/>`,$=(F,A,I)=>i(F,"none",I,A),c=(F,A)=>i(F,A,0,"none"),Q=(F,A,I,O,X,q="none",e1=0)=>`<ellipse cx="${F}" cy="${A}" rx="${I}" ry="${O}" fill="${X}" stroke="${q}" stroke-width="${e1}"/>`,P=F=>[-1,1].map(A=>d(`scale(${A} 1)`,F(A))).join(""),g="#B7B0A6",h="#F5AD78",u=e?0:Math.max(0,-Math.cos(n)),p=a||u>.73,k=`<defs><linearGradient id="${t}-chin" x1="0" y1="0" x2=".1" y2="1">
    <stop stop-color="#72503F"/><stop offset=".48" stop-color="#AA7556"/><stop offset="1" stop-color="#633F30"/>
  </linearGradient></defs>`,C="url(#"+t+"-chin)",w=i("M4 -3 Q2 -9 -2 -7 Q-7 -6 -4 3 Q-2 9 3 6Z","#E99C66",1.8)+$("M-2 -2 Q-.6 -5 1 0 L-.3 2.4","#9F5939",1.3);function M(F,A,I){const O=e?1.33:.48,X=p?$("M-6 .6 Q-.8 -2.7 5.5 .12",r,1.75)+$("M-6.7 1.5 L-8.1 2.2 M-4.5 2.4 Q-.5 3.49 3.5 1.92","#C4794F",1.05):c("M-6.2 .2 Q-.1 -5.8 5.8 .25 Q.2 5.4 -6.2 .2Z","#FFF3DA")+Q(O,0,2.98,2.95,"#63412A")+Q(O+.25,-.04,1.88,2.41,"#291E19")+Q(O-.6,-1.19,.86,.86,"#FFF8EA")+$("M-6.3 .3 Q-.7 -5.7 5.8 0",r,1.72),q=Q(.2,1,9.45,7.82,"#E8F2F712","#372D2A",1.29)+$("M-7 -2.2 Q-6 -4 -3 -4.9 M4.5 6.3 L6.5 4.8","#FFF2D1",1.13);return d(`translate(${F} ${A})`,d("scale("+I+" 1)",$("M-6.8 -6.4 Q-.85 -8.9 6.4 -6.8","#443027",2.68)+$("M-6.7 -7 Q-3.3 -8.5 -1.6 -8.1","#76503B",1.12))+d(e?"scale(.95 .706)":"scale(.95 .86)",X)+d("scale(.9)",q))}function y(){const F=t+"-moustache";return'<defs><linearGradient id="'+F+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#925536"/><stop offset=".39" stop-color="#5B3827"/><stop offset="1" stop-color="#9D6747"/></linearGradient></defs>'+c("M-13.8 54.15 Q-13.75 47.85 -10.1 47.12 C-8.19 48.6 -5.45 46.6 -.43 48 Q1.83 48.54 3.9 47.43 Q6.5 46.73 9.68 47.77 Q11 48.01 11.55 49.5 Q11.7 53.1 9.4 55.2 Q10.45 51.1 8.6 50.2 Q-.1 53.8 -10.27 50.3 Q-12.17 50.5 -12.65 55.6Z","url(#"+F+")")+c("M-10.45 49.85 Q-.4 52.1 9.26 49.98 Q7.1 53.55 .3 53.75 Q-4.9 53.48 -10.45 49.85Z","#DD7F69")+c("M-10.45 49.85 C-6.55 50.8 5.55 50.6 9.26 49.98 C7.15 52.31 -7.85 52.44 -10.45 49.85Z","#3F241D")+c("M-5.05 52.27 Q-.3 53.3 3.8 52.37 Q1.5 54.1 -2.7 53.15Z","#F9AE8B")+c("M-5.05 54.76 Q-.4 56.43 5.4 54.86 Q2.1 58.5 -2.6 58.65Z","#9E6547")+$("M-15 49.8 Q-14.6 48.3 -12.1 47 M10 47.7 Q11.36 48.22 11.48 49","#C17A50",1.02)}function m(){const F="M-22 30 Q-22 17 -11 11 Q1 6 13 11 Q24 17 22 35 Q21.6 51 16 56 Q5 67 0 66 Q-6 67 -17 56 Q-23 50 -22 30Z",A=i(F,"#DE8D59",2.35)+c("M-18 30 Q-18 11 1 12 Q20 12 20 30 L18 42 Q16 50 9 53 L0 58 Q-14 56 -18 42Z","#FFB87E"),I=c("M-22 33 Q-21 46 -14 48 Q-11 57 0 59 Q10 58 14 48 Q20 45 22 32 Q21 52 16 56 Q5 67 0 66 Q-6 67 -17 56 Q-23 50 -22 33Z",C)+P(()=>$("M19.2 45L18.5 48 M17 48L15.2 51 M15.6 51L13.7 54 M13.6 55L11.9 57.5 M10.4 57.8L9 59.7 M7.7 58.8L6.6 61.8 M4 60.8L3.6 63.6","#6B4534",1.07))+i(F,"none",2.2),O=i("M-22 36 Q-28 20 -18 13 L-21 13 Q-18 8 -12 8 L-14 6 Q-10 6.2 -7 6 Q-4 2.3 4 2 L3.2 3.6 Q14.4 1.6 19 10 Q27 14 22 35 L20 30 Q20 17 13 14 Q4 9 -11 13 Q-19 17 -20 33Z",f,2.16)+$("M-21 23 Q-19 14 -12 13 M-17 11 L-12.8 10 M-10 10 Q-8 6 -3 5 M-3 9 Q1 5 7 6 M5 9 Q11 7 16 11 M17 13 Q22 17 22 22","#79543A",1.65)+$("M-19 19 L-17.1 16.1 M-6 8L-3.8 6.5 M9.6 8.7L12.7 9.7","#B67B51",.94);return P(()=>d("translate(-22.4 38.4)",w))+A+I+O+P(()=>Q(14.9,44,4.9,2,"#ED9165"))+$("M-.6 36 L-2.2 43.1 Q-4 46.3 .4 46.8 Q4.5 46.7 4.3 44.7","#B66240",1.49)+$("M-1.4 44.8 Q.3 44.1 2.5 45.3","#FFD7A6",1.4)+M(-10.8,36.9,1)+M(10.8,36.9,-1)+$("M-2.65 35.9 Q-.3 34.6 2.65 35.9 M-24 33.1L-18.8 34.4 M24 33.1L18.8 34.4","#382B25",1.65)+y()}function H(){const F="M-22 34 Q-22 9 4 8 Q25 8 23.8 32 Q24 44 21 53 Q17.2 63.3 9.7 65.1 Q2.5 66.9 -11 57 Q-21.2 49.2 -22 34Z",A=c("M-17.6 33 Q-11 48 -4.5 48 Q.6 57 9.8 58.8 Q16 57.7 19.4 48.5 Q22 46 23.6 37 Q23.5 46.3 21 53 Q17.2 63.3 9.7 65.1 Q2.5 66.9 -11 57 Q-18 51 -17.6 33Z",C)+$("M-14 44.5L-12.3 48 M-11.1 47.2L-9 50 M-10 51L-7.1 54 M-6 50.5L-4.2 53.8 M-5 54.6L-2.2 57 M-1 54.6L1 57.4 M1 58.2L3.4 61 M5 59L6.5 62 M9 60.6L9.5 63 M13 59.7L12.1 62 M16.7 56L15.7 58 M19.2 52L18 55","#704733",1.04),I=i("M-19 48 Q-25 43 -26 32 Q-29 18 -19 12 L-22 11 Q-18 8 -12 8 L-14 6 Q-9 6 -7 6 Q-4 2.2 4 2 L3 3.6 Q15 1.6 20 10 Q27 14 23.5 31 L22.6 25 Q22 15 15 13 Q3 9 -8 15 Q-13 17 -13.9 29 L-15.3 37 L-18 36Z",f,2.26)+c("M-23 34 Q-22 22 -15 19 L-18 24 L-15.4 23 Q-17 28 -16 34 L-19 37Z","#594031")+$("M-22 25 Q-21 16 -11.7 13 M-20 27 Q-18 21 -16.7 21 M-15 11 Q-8 6 -3 6 M-6 10 Q.8 5 7 6 M2 9 Q9 7 16 10 M17.7 12 Q21.4 14 22.2 18","#79543B",1.52)+$("M-6 9L-3 7.8 M6 9L10.4 8.7 M-20 19L-17 17","#AD784D",1);return i(F,"#E99F69")+c("M-11.9 35 Q-13 15 -4 13 Q17 6 21.5 19 Q24 36 21 42 Q20 50 15 54 L9.6 58 Q-5 56 -11.9 40Z","#FFB87E")+A+i(F,"none",2.23)+I+d("translate(-19.3 38.7) rotate(-8)",w)+Q(-6.4,44.7,5.15,2.1,"#EE9063")+Q(20.3,44,2.1,1.5,"#EE9063")+$("M9.4 36.3 Q10.3 40 13.7 43.2 Q15.8 45.9 11.5 46.6 Q8 46.9 7 45.5","#B66240",1.42)+$("M10 44.3 Q11.3 44.8 13.2 44.2","#FFDBAA",1.26)+$("M-20.6 32.6 L-9.8 35.2 M6.2 35.6 Q8.8 34.5 11 35.9","#3D302A",1.56)+$("M-17 32.9 L-12.5 34","#9A826F",.86)+M(-1.9,36.9,1)+d("translate(17.2 36.6) scale(.75 1)",M(0,0,-1))+d("translate(9.25 0) scale(.863 1)",y())}const x=e?Math.cos(n):0,S=e?1.25*Math.cos(2*n):-.5*Math.sin(n),z=e?(s?6:2.8)+1.2*x:0,E=F=>{const A=((n/(Math.PI*2)+(F<0?0:.5))%1+1)%1,I=Math.max(0,2*A-1),O=e?Math.sin(I*Math.PI)**1.52:0,X=e?F*1.7+76*(.25-A+I*I*(3-2*I)):F*11.8,q=F*(e?2.6:9.7),e1=89+S,o1=e?(s?36:22)*Math.sin(I*2*Math.PI)*(1-.39*I):0,J=111-(s?10:7.4)*O,s1=X-q,c1=J-e1,l1=Math.hypot(s1,c1),Q1=e?Math.sqrt(Math.max(1.2,14.77**2-l1*l1/4)):1,a1=(X+q)*.5+Q1*c1/l1,v=(J+e1)*.5-Q1*s1/l1,L=`M${q} ${e1} L${a1} ${v} L${X} ${J}`;return $(L,r,16)+$(L,F<0?"#A0BCD5":"#829CB6",11.55)+$(`M${a1+3} ${v-1.6} l-2.3 1.5`,"#66809B",1.4)+d(`translate(${X} ${J}) rotate(${o1}) scale(${e?1:F} 1)`,i("M-6 -2 Q3 -4 7 .4 L12 2 Q15 3 13 7 H-6 Q-7 4 -6 -2Z",F<0?"#69594F":"#87766C")+$("M-5 4.9 H11.7","#FFF5E6",2.1)+$("M1.5 -.8 L4.7 1","#E8E1D8",1.33))},B=F=>{const A=F*(e?6.8:17.5),I=68,O=e?F*(s?.95:.72)*x-.15:F*.12,X=O+(e?s?.94:.39:.12),q=A+13*Math.sin(O),e1=I+13*Math.cos(O),o1=(q+11.3*Math.sin(X))*(1-l)+4.3*F*l,J=(e1+11.3*Math.cos(X))*(1-l)+85.1*l,s1=`M${A} ${I} Q${q+l*F*5} ${e1+l*6} ${o1} ${J}`;return $(s1,r,15.6)+$(s1,F<0?"#B7B0A9":"#918A84",10.9)+d(`translate(${o1} ${J}) rotate(${Math.atan2(q-o1,J-e1)*57.3})`,i("M-5 -3 Q-7 .4 -4 4 Q-2.5 7 2.7 5 Q6.7 3 5 -.7 Q4 -4 0 -4Z",h,1.9)+$("M1.6 -.5 Q3 -.1 3 1.5","#B76C46",1.23)+i("M-6 -7 H6 V-3 H-6Z",F<0?"#5196B8":"#564E48",1.6))},Y=i("M-19 68 Q-17 60 -8 59 H11 Q18 60 20 70 L21 92 Q2 96 -21 92Z",g,2.45)+c("M-19 84 Q0 92 18 85 L18 91 Q1 94 -19 91Z","#9C9488")+$("M-19 91 Q2 94 19 91","#65483A",3)+i("M7 70 H17 V77 H7Z","#2F5C53",1.38)+$("M9 74.3 H15","#FFF7ED",1.31),V=(e?B(1):"")+(e?d("scale(.82 1)",Y):Y)+(e?"":B(1))+B(-1),D=e?d(`translate(1 .6) rotate(${4.6-.46*z+.72*Math.sin(n)} 0 54)`,H()):d(`rotate(${(2+10*u+.8*Math.sin(n))*(1-l)} 0 62)`,m());return k+'<g transform="translate(80 0)" stroke-linejoin="round" stroke-linecap="round">'+Q(0,120.3,31,4,v1())+E(1)+E(-1)+d(`translate(0 ${2.9+S}) rotate(${z} 0 86)`,V+D)+"</g>"}function V2(t,n,o,a,l=0){const e="#483938",s="#F9F3E9",r="#FFFCF4",f="#AF9991",d="#918A90",i=a1=>Math.max(0,Math.min(1,a1)),$=a1=>i(a1)**2*(3-2*i(a1)),c=(a1,v,L=2.5,b=e)=>`<path d="${a1}" fill="${v}" stroke="${b}" stroke-width="${L}"/>`,Q=(a1,v,L=1.7)=>c(a1,"none",L,v),P=(a1,v)=>c(a1,v,0,"none"),g=(a1,v)=>`<g transform="${a1}">${v}</g>`,h=(a1,v,L,b,R,W="none",i1=0)=>`<ellipse cx="${a1}" cy="${v}" rx="${L}" ry="${b}" fill="${R}" stroke="${W}" stroke-width="${i1}"/>`,u=Math.sin(n*Math.PI),p=$(n/.29)-$((n-.57)/.43),k=$(n/.2)-$((n-.42)/.58),C=$(n/.26)-$((n-.73)/.27),w=$(n/.12)-$((n-.72)/.28),M=[62-5*C-4*l,94-9*l-16*C-6*k-4*o],y=[89+7*p,91-20*C-4*p-9*o],[m,H]=M,[x,S]=y,z=`<defs><linearGradient id="${t}-plume" x1="0" y1="0" x2=".7" y2="1">
   <stop stop-color="#9A8A85"/><stop offset=".35" stop-color="#CEBDB2"/><stop offset=".78" stop-color="#F0E5D6"/><stop offset="1" stop-color="#FFFBF0"/></linearGradient>
   <radialGradient id="${t}-mask" cx=".53" cy=".36" r=".6">
    <stop stop-color="#C1AEA3"/><stop offset=".6" stop-color="#EAE0D3"/><stop offset="1" stop-color="#FFFCF6"/>
   </radialGradient></defs>`,E=20+21*k-46*p-12*l-14*o+13*Math.sin(n*Math.PI*2-.6),B=g(`translate(${m} ${H}) rotate(${E})`,c("M7 8 C-9 21 -33 15 -39 3 L-43 7 Q-47 1 -44 -7 L-49 -5 Q-49 -17 -39 -24 L-44 -24 Q-37 -36 -24 -34 Q-14 -33 -12 -26 C-20 -30 -24 -24 -23 -15 Q-22 -1 1 -10Z",`url(#${t}-plume)`,2.7)+P("M-40 -8 Q-40 -28 -25 -30 Q-37 -23 -33 -16 L-30 -18 Q-32 -10 -23 -4 Q-34 -5 -35 -12Z","#F7E9D8")+Q("M-32 0 Q-26 7 -13 6 M-39 -21 Q-34 -26 -28 -26","#B49C8E",1.7)),Y=(a1,v)=>{const L=a1?y:M,b=L[0]+(v?-4:4),R=L[1]+(v?4:-3),W=a1?(v?88:105)+(v?48:41)*p:(v?52:67)-(v?29:26)*k-(v?13:17)*l,i1=a1?113-(v?40:52)*p+5*Math.sin(n*2*Math.PI)*p:113-(v?32:23)*k-4*C-(v?9:12)*l,h1=(b+W)/2+(a1?-4:7)*(1-.8*C),T=(R+i1)/2+(a1?3:2)*(1-C),j=`M${b} ${R} Q${h1} ${T} ${W} ${i1}`,G=v?r:"#D9CEC6",K=`M${W-1} ${i1+1} l3 0`,t1=Q(j,e,14)+Q(K,e,13.4),N=Q(j,G,9)+Q(K,G,8.5)+Q(`M${W-1} ${i1+3} l.1 2 M${W+2} ${i1+3} l.2 1.4`,f,1.15);return{outline:t1,fill:N}},V=Y(!1,!0),D=Y(!1,!1),F=Y(!0,!0),A=Y(!0,!1),I=`M${m-8} ${H-15} Q${m+4} ${H-23} ${x-3} ${S-20} Q${x+24} ${S-25} ${x+19} ${S+2}
 Q${x+16} ${S+20} ${x-3} ${S+17} Q${m-5} ${H+22} ${m-14} ${H+13}
 L${m-18} ${H+15} L${m-17} ${H+8} Q${m-24} ${H-5} ${m-8} ${H-15}Z`,O=P(I,s)+P(`M${m-16} ${H} Q${m-12} ${H+12} ${x} ${S+10} L${x+1} ${S+16} Q${m-18} ${H+22} ${m-16} ${H}`,"#E3D7CE"),X=g(`translate(${x} ${S-3}) rotate(${-13*p})`,c("M-23 -19 Q-31 -15 -32 -5 L-27 -7 Q-31 -1 -31 7 L-26 4 Q-26 12 -20 16 L-20 11 Q-16 17 -8 20 L-9 16 L-3 22 L2 17 L4 20 Q12 19 18 11 L19 15 Q28 9 28 -1 L32 2 Q31 -11 19 -20Z",r,2,"#B09E93")+P("M-24 -4 Q-7 6 22 -6 L17 4 L13 1 L10 7 L5 4 L-2 12 L-4 6 L-11 8Z","#E9E0D6")),q=a1=>g(`scale(${a1} 1)`,c("M11 -21 Q17 -28 23 -32 Q29 -35 29 -24 L28 -7Z","#CAB7A9",2.4)+P("M17 -21 L25 -28 L25 -14Z","#E59592")+Q("M18 -23 L24 -17 L23 -22","#FFF8F1",1.75)),e1=4*C+1.5,o1=a1=>{const v=a1*12.2+e1;return g(`translate(${v} -2) scale(${a1} 1)`,P("M-9 0 Q-11 -11 -1 -11 Q4 -12 10 -6 L6 -6 L11 -1 Q2 0 0 6Z","#B6A59D")+(a?Q("M-6 0 Q0 4 6 -1",e,2.6):h(0,0,7.25,7.7,"#83C4B9","#392F34",2.1)+P("M-6 -2 Q-1 -8 6 -3 L5 -6 Q-2 -12 -6 -2Z","#427980")+h(.94*a1,0,4.35,6,"#22252C")+h(-1.1*a1,-3.3,1.88,1.88,"#FFFFFE")+h(3.8*a1,3.6,1.08,1.08,"#EFFFE9")+Q("M-7 -2 Q-1 -11 6 -5 L8 -7","#372C32",1.57)))},J=g(`translate(${e1+.9} 0)`,h(-4.9,8.4,7.3,5.8,r)+h(4.9,8.4,7.3,5.8,r)+c("M-3.7 4.8 Q-3.4 3.2 0 3.7 Q3.8 3.2 3.7 4.8 Q2 7.6 0 7.8 Q-1.7 7.4 -3.7 4.8Z","#C57578",1.42)+Q("M0 8 L0 10 Q-3 9 -5 12 M0 10 Q3 9 5 12","#63434A",1.49)),s1=c("M-26 -15 Q-18 -28 -3 -25 L-7 -29 Q3 -29 7 -25 L7 -28 Q22 -25 28 -12 L31 -15 Q36 -7 33 -2 L36 -3 Q37 4 33 9 L36 9 Q31 18 22 19 L24 21 Q15 27 9 24 Q0 30 -13 24 L-12 27 Q-22 26 -28 18 L-26 18 Q-34 15 -36 6 L-32 8 Q-37 -3 -33 -8 L-31 -6 Q-31 -14 -26 -15Z",`url(#${t}-mask)`,2.65),c1=P("M-31 1 Q-23 9 -14 7 L-17 5 Q-9 4 -2 7 Q8 4 20 5 L18 7 Q25 8 30 3 Q26 19 12 20 L13 18 Q4 25 0 21 Q-5 24 -15 19 L-13 21 Q-26 16 -31 1Z",r)+P("M-16 -22 Q-8 -21 -5 -10 Q-8 -17 -16 -22 M-5 -24 L0 -12 L2 -23 L-1 -20 Z M6 -10 Q10 -20 18 -21 Q12 -18 6 -10","#A8968C")+Q("M-27 -10 Q-22 -16 -17 -16 M26 -11 L21 -16","#F9F3E7",2.2),l1=a1=>g(`translate(${e1} 0) scale(${a1} 1)`,Q("M10 9 Q19 7 30 10 M11 12 Q22 12 28 17","#A59893",1.13)+h(17,7,4.1,1.8,"#F0C1BB")),Q1=g(`translate(${x+3+8*C} ${S-21-5*o-3*C}) rotate(${-6*o-10*Math.sin(2*Math.PI*n)}) scale(${.98-.045*C})`,q(-1)+q(1)+s1+c1+o1(-1)+o1(1)+l1(-1)+l1(1)+J);return`<g stroke-linejoin="round" stroke-linecap="round">${z}${B}${D.outline+D.fill+A.outline+A.fill}
  ${c(I,s,3.2)}${V.outline+F.outline}${O}${V.fill+F.fill}${X}${Q1}</g>`}function S2(t,n,o,a=!1){const l=n==="gather",e=n==="leap",s=y=>(y=Math.max(0,Math.min(1,y)),y*y*(3-2*y)),r=e?1:l?1-o:o,f=s((r-.37)/.15),d=e?0:l?.91*s((o-.12)/.27):.81*(1-s((o-.62)/.36)),i=e?s((o-.72)/.16)*(1-s((o-.88)/.12)):0,$=f?V2(t,e?o:l?1:0,d,r<.54||l&&o<.11,i):"",c=f===1?"":s2(t,0,"idle",a||r>.12,s(r/.19)),Q=(y,m,H=1)=>`<g opacity="${H}" transform="${y}">${m}</g>`,P=[["#FFE18B","#BB7838"],["#9DE8DB","#418B89"],["#FFD397","#B9704E"]];function g(y,m,H,x=0,S=0){const[z,E]=P[x];return Q(`translate(${y} ${m}) rotate(${S}) scale(${H})`,`<path d="M0 -7.5 Q1 -1.5 6.4 0 Q1 1.25 0 7.5 Q-1 1.25 -6.4 0 Q-1 -1.5 0 -7.5Z" fill="${z}" stroke="${E}" stroke-width="1.17" stroke-linejoin="round"/>
       <path d="M0 -3L1.6 0 0 3 -1.6 0Z" fill="#FFFDEE"/>`)}if(e){const y=Math.sin(o*Math.PI),m=4*o*(1-o),H=Array.from({length:7},(S,z)=>{const E=(1.23*o+z/7)%1,B=68-58*E,Y=51+10*Math.sin(E*2*Math.PI+.6)-25*m+5*Math.cos(z*2),V=Math.sin(Math.PI*E)**.65*(z%2?.56:.88);return g(B,Y,V,z%3,12-32*E)}).join(""),x=.08*Math.sin(2*Math.PI*o)**2*(1-m);return Q("translate(0 0)",H,y**.45)+Q(`translate(80 119) scale(${1+.55*x} ${1-x}) translate(-80 -119)`,$)}const h=s((r-.19)/.23)-s((r-.48)/.26),u=s((r-.02)/.31)-s((r-.57)/.39),p=s((r-.29)/.55),k=r*Math.PI*1.17;let C="",w="";if(u>0){for(let y=0;y<12;y++){const m=k+2*Math.PI*y/12,H=80+(39+25*p)*Math.cos(m),x=65+(33+15*p)*Math.sin(m)+Math.cos(m)*6,S=(y%2?.51:.95)*(.81+.28*Math.sin(16*r+3*y));w+=g(H,x,S,y%3,r*35+y*8)}C=Q(`translate(80 65) rotate(${-23+r*41})`,`<ellipse rx="${40+21*p}" ry="${12+25*p}" fill="none" stroke="#E6AB5F" stroke-dasharray="28 8 3 8" stroke-dashoffset="${-145*r}" stroke-linecap="round" stroke-width="2.2"/>
       <ellipse rx="${40+19*p}" ry="${28+13*p}" fill="none" stroke="#8BD4C5" stroke-dasharray="8 10" stroke-dashoffset="${140*r}" stroke-width="1.6"/>`,u)}const M=h<=0?"":Q(`translate(80 69) scale(${.68+.33*h})`,`<path d="M-30 26 Q-52 24 -42 1 Q-56 -16 -35 -27 Q-34 -46 -11 -40 Q0 -54 14 -40 Q35 -46 35 -25 Q59 -17 43 0 Q52 19 29 26 Q22 40 0 33 Q-16 42 -30 26Z" fill="#FFF0CD" stroke="#E0BC7B" stroke-width="2"/>
     <path d="M-30 -24 Q-23 -34 -15 -30 M-38 -8 Q-42 -16 -34 -19 M28 18 Q41 15 37 5" stroke-linecap="round" stroke="#FFFEF4" stroke-width="5" fill="none"/>
     ${g(-1,-3,2.76,0,14*r)}${g(-18,10,.84,1)}${g(17,-18,.85,1)}`,h);return C+Q("translate(0 0)",c,1-f)+`<ellipse cx="78" cy="118" rx="45" ry="4.3" fill="#755F55" opacity="${.18*f}"/>`+Q("translate(0 0)",$,f)+M+Q("translate(0 0)",w,u)}function T2(t,n,o,a){const l=a.frame!==void 0,e=a.dir,s=l?S2(t,a.action,a.frame,o):s2(t,a.action==="walk"?a.phase:n*1.56,a.action,o);return(a.action==="leap"?`<ellipse cx="${a.x}" cy="190" rx="${42-a.height*.31}" ry="3.8" fill="${v1()}"/>`:"")+`<g transform="translate(${a.x} ${a.y}) scale(${e*.94} .94) translate(-80 -118)">${s}</g>`}function Et(t,n,o=!1,a=0){const l="#2E2320";return`<g stroke-linecap="round" stroke-linejoin="round">
    <path d="M25 29 Q23 44 29 55 Q35 66 56 69 Q75 71 83 60 Q88 54 85 45 L84 29Z" fill="#F3C7A4" stroke="${l}" stroke-width="3.05"/>
    <path d="M25 27 Q21 43 32 54 L39 50 L42 42 L45 39 L43 30Z" fill="#242330" stroke="${l}" stroke-width="1.6"/>
    <path d="M43 33 H84 V39 Q65 36 45 41Z" fill="#CF8767" opacity=".35"/>
    <ellipse cx="52" cy="55" rx="6" ry="2.9" fill="#E4987B" opacity=".52"/>
    <ellipse cx="81" cy="54.2" rx="3.8" ry="2.6" fill="#E4987B" opacity=".55"/>
    <path d="M49 ${42-1.6*a} Q54 39 61 ${41+2.9*a} M73 ${40+2.7*a} Q77 38 81 ${40-1.1*a}" stroke="${l}" stroke-width="3.05" fill="none"/>
    ${o?'<path d="M51 46L61 49L52 51 M81 45L74 48L81 50" fill="none" stroke="#2E2320" stroke-width="2.5"/>':n?'<path d="M50 48 Q56 52 62 48 M74 47Q78 50 82 47" fill="none" stroke="#2E2320" stroke-width="2.6"/>':`
       <path d="M50 48 Q56 45 62 47 M74 46.8 Q78 44.7 82 46.6" fill="none" stroke="${l}" stroke-width="2.8"/>
       <ellipse cx="58.5" cy="49.05" rx="3.32" ry="3.19" fill="${l}"/><circle cx="59.7" cy="47.93" r=".93" fill="#FFFDF4"/>
       <ellipse cx="79.7" cy="48" rx="2.53" ry="3.05" fill="${l}"/><circle cx="80.35" cy="46.9" r=".81" fill="#fff"/>`}
    <path d="M68 52 Q71 55 73 52" stroke="#BF7C59" stroke-width="2.12" fill="none"/>
    <path d="M62 59 Q69 61.5 77 56.9" stroke="${l}" stroke-width="2.55" fill="none"/>
    <path d="M67 62.5 Q70 63 73 61.9" fill="none" stroke="#CD8865" stroke-width="1.54"/>
        <g stroke-linecap="round" stroke-linejoin="round">
          <path d="M26 27 Q23 22 26 18 Q24 11 32 8 Q38 4 45 5 Q53 2.2 60 4.8 C76 5 85 13 86 26 L70 29 Z" fill="#353745" stroke="#2E2320" stroke-width="3.1"/>
          <path d="M29.5 16 Q31 10 43 8 Q37 12 37 16 Q41 13 50 12 Q38 16 34 22 L28 23 Q31 19 35 18 Z" fill="#545B6D" opacity=".4"/>
          <path d="M68 8 Q76 12 77 22 L84 24 Q82 13 68 8Z" fill="#352128" opacity=".21"/>
          <path d="M41 19 Q42 13 47 9 M53 17 Q53 12 55 8 M65 17 Q65 13 63 9 M74 19 Q73 15 71 13" fill="none" stroke="#545B6D" stroke-width="1.7" opacity=".73"/>
          <path d="M24 27 Q24 24 27 23 C39 19 67 17 84 21 Q87 22 87.5 25 L88 32 Q88 35 85 35.6 Q56 32 28 38 Q24 38 24 35 Z" fill="#2C2F3B" stroke="#2E2320" stroke-width="3.1"/>
          <path d="M28 27 Q51 20 83 24" stroke="#545B6D" fill="none" stroke-width="1.35" opacity=".8"/>
          <path d="M29 28 l.6 5 M33 27 l.7 5.6 M37 26 l.7 6 M41 25.5 l.6 6 M45 25 l.6 6 M49 24.7 l.5 6 M53 24.6 l.4 6 M57 24.6 l.3 5.7 M61 24.6 l.2 5.7 M65 24.6 l.1 5.7 M69 24.6 l-.1 5.9 M73 24.8 l-.2 5.9 M77 25 l-.2 6 M81 25.7 l-.2 5.7 M84.4 26.2 l-.2 5.5" stroke="#545B6D" stroke-width="1.4" opacity=".78"/>
          <g transform="translate(49 22.1) rotate(-2)">
            <rect width="10" height="10.5" rx="1.5" fill="#E6E4D9" stroke="#2E2320" stroke-width="1.35"/>
            <path d="M2.2 7.5 L4.1 3.2 L5.7 6 L7.7 3.5 M7.7 6.7 l.1.8" stroke="#30313B" stroke-width="1.65" fill="none"/>
          </g>
        </g>
    <path d="M31 40 Q30 19 42 7" stroke="${l}" stroke-width="8.6" fill="none"/>
    <path d="M31 40 Q30 19 42 7" stroke="#616676" stroke-width="3.65" fill="none"/>
    <rect x="22" y="35" rx="8.6" width="21" height="24" fill="#272938" stroke="${l}" stroke-width="3"/>
    <rect x="25" y="38" rx="6" width="14" height="18" fill="#474A59" stroke="#191C29" stroke-width="1.48"/>
    <path d="M28 48Q27 42 31 41" fill="none" stroke="#9497A4" stroke-width="2"/>
  </g>`}function z2(t,n,o,a){const l="#2E2320",e="#782439",s="#591828",r="#2A2D36",f="#F4EFE6",d=Math.sin(n),i=Math.cos(n),$=.5-.5*i,c=(w,M,y=2.7,m=l)=>`<path d="${w}" fill="${M}" stroke="${m}" stroke-width="${y}"/>`,Q=(w,M,y=1.8)=>c(w,"none",y,M),P=(w,M,y)=>Q(w,l,y+5.2)+Q(w,M,y),g=(w,M)=>`<g transform="${w}">${M}</g>`,h=w=>`<g stroke-linecap="round" stroke-linejoin="round">${w}</g>`,u=(w,M,y,m=1,H=!0)=>g(`translate(${w} ${M}) rotate(${y}) scale(${m} 1)`,c("M-7 -4 Q3 -6 12 -2 Q16 -1 15 4 Q5 6 -7 4Z",H?"#353844":"#2C2E36")+Q("M-5 2.6 H14",H?f:"#CBC7C2",2.5));if(o==="idle"||o==="happy"){const w=o==="idle",M=w?1.13*Math.sin(2*n):.75*d;let y=xt(w?"signature":"happy",a,t);const m=(H,x)=>{const S=`id="${t}-h-${H}"`;y=y.replace(S,`${S} transform="${x}"`)};return m("head",`translate(0 ${1.1*M}) rotate(${(w?1.6:2.1)*d} 56 68)`),m("torso",`translate(0 ${M})`),w&&(m("guard",`translate(0 ${M})`),m("fist-l",`rotate(${3.1*Math.sin(n*2+.6)} 31 84)`),m("fist-r",`rotate(${2.8*Math.sin(n*2+2.2)} 81 81)`)),g("translate(24 2)",y)}if(o==="sleep"){const M=xt("happy",!0,t).split(`<g id="${t}-h-head">`)[1].split('<g transform="translate(93 15)">')[0].replace(/<\/g>\s*$/,"");return h(P("M60 91 Q41 79 34 82 L18 93","#222632",13.3)+u(18,93,65,-1,!1)+P("M64 101 Q47 98 43 104 L29 110",r,14)+u(29,110,69,-1)+g(`rotate(${1.3*$} 55 106)`,c("M56 78 Q74 70 91 80 Q102 84 99 106 Q82 118 55 115 Q52 96 56 78Z",e)+c("M56 105Q79 110 89 103L87 112Q69 116 56 113Z",s,0)+c("M87 73 Q96 70 103 78 L99 99 Q86 86 87 73Z",s)+Q("M61 81L59 111 M67 103L63 93",s,1.8)+P("M85 100 Q95 114 115 108",s,13)+g(`translate(119 ${80-.37*$}) rotate(${62+1.1*$}) scale(.866) translate(-56 -36)`,M)+c("M85 89 Q80 79 70 87 Q58 103 70 114 Q77 119 96 115 L95 103 L79 102 Q88 95 85 89Z","#81273C")+Q("M70 104Q74 101 79 102 M90 105L91 114",s,1.85)+c("M95 104 Q106 99 108 107 Q108 115 96 114Z","#F2C6A2",2.23)+Q("M102 110L106 109","#C9846B",1.2)))}const p=92-1.67*d*d,k=w=>{const M=((n/(Math.PI*2)+(w?0:.5))%1+1)%1,y=Math.max(0,2*M-1),m=Math.sin(y*Math.PI),H=m*(13+18*Math.cos(y*Math.PI)),x=M<=.5?12.5-50*M:-12.5+25*y*y*(3-2*y)-1.8*Math.sin(y*2*Math.PI),S=80+x,z=113-8.8*m,E=z-p,B=Math.hypot(x,E),Y=Math.sqrt(Math.max(0,12.35*12.35-.25*B*B))/B,V=80+.5*x+E*Y,D=p+.5*E-x*Y;return P(`M80 ${p}L${V} ${D}L${S} ${z-3.75}`,w?r:"#23232C",11.9)+u(S,z,H,1,w)},C=w=>{const M=(w?-1:1)*i,y=w?77:95,m=y-6+6*M,H=p-5-2*M*M,x=m+(w?14:17)+2*M,S=H-10-6*M,z=`M${y} ${p-22} Q${m-5} ${H+2} ${m} ${H} L${x} ${S}`;return P(z,w?"#81273C":s,11.5)+g(`translate(${x} ${S}) rotate(${53-19*M})`,c("M-6 7 L-7 -4 Q-7 -10 -2 -10 L3 -10 Q8 -8 7 -2 L6 7Z","#E43035",2.5)+c("M-5 1 Q3 1 4 -8 Q7 -5 5 5 L-4 6Z","#B51F2D",0)+Q("M-4 -7 L-1 -8","#FF9980",1.8)+Q("M-5 -3L1 -4M-5 1L2 0M4 -3L6 -4","#911928",1.55)+c("M-6 5H6V10H-6Z","#242630",1.85))};return h(k(!1)+k(!0)+C(!1)+g(`translate(80 ${p}) rotate(6)`,c("M-17 6 Q-20 -19 -13 -25 Q0 -32 14 -22 Q20 -10 17 6Q0 10 -17 6Z",e)+c("M-14 -27 Q-27 -28 -24 -20 Q-22 -9 -17 -9 L-6 -23Z",s)+c("M3 -4 L16 -5 L17 3 H5Z","#631C2E",1.7)+Q("M14 -20L15 -8",l,1.9)+Q("M7 -11L9 -11 M12 -12L14 -12",f,2.5))+g(`translate(84 ${p-52+.5*i}) rotate(${1.2*d}) translate(-56 -36)`,Et(t,a))+C(!0))}function bt(t,n,o=!1,a,l=!1){const e=15*Math.max(0,Math.min(1,n)),s="#2E2320",r="#591828",f="#80253D",d=v=>Math.max(0,Math.min(1,v)),i=v=>d(v)**2*(3-2*d(v)),$=(v,L,b)=>v+(L-v)*b,c=(v,L)=>i((e-v)/(L-v)),Q=c(5.8,7.3)*(1-c(12.25,14.2)),P=c(1.04,1.86)*(1-c(2.24,3.12)),g=c(3.23,3.99)*(1-c(4.92,5.98)),h=(v,L)=>`<g transform="${v}">${L}</g>`,u=(v,L,b=2.65,R=s)=>`<path d="${v}" fill="${L}" stroke="${b?R:"none"}" stroke-width="${b}"/>`,p=(v,L,b)=>u(v,"none",b,L),k=(v,L,b)=>p(v,s,b+5.15)+p(v,L,b),C=v=>{let L=0;for(;L<v.length-2&&e>v[L+1][0];)L++;const b=v[L],R=v[L+1],W=d((e-b[0])/(R[0]-b[0]));return b.slice(1).map((i1,h1)=>{const T=v[Math.max(0,L-1)][h1+1],j=v[Math.min(v.length-1,L+2)][h1+1],G=R[h1+1],K=(i1-T)*(G-i1)>0?(G-T)/2:0,t1=(j-G)*(G-i1)>0?(j-i1)/2:0;return $(i1,G,i(W))+W*(1-W)*((1-W)*K-W*t1)})},w=(v,L,b,R,W=0)=>h(`translate(${v} ${L}) rotate(${b}) scale(${1+.16*W})`,u("M-6.6 .8V-5.5Q-7 -10 -3 -11L3 -11Q7 -10 7 -6L6 2Q0 4 -6.6 .8Z",R?"#E63840":"#C62A35",2.45)+u("M-6 -2Q1 1 6 -6L5 1Q0 4 -6 1Z","#B31D32",0)+p("M-5 -6L4 -7M-4 -2L4 -3","#871E31",1.42)+p("M-4.5 -8.5L-.1 -9.2","#FF998A",1.6)+h(R?"":"scale(-1 1)",u("M6 -.3Q9 -5 6 -6L3 -4Q1 -.5 3 1Z","#E93942",1.35))+u("M-6.6 1H6.6V6Q1 8 -6.6 6Z","#242633",1.9)+p("M-4 3.3H.5","#555567",1.3)),M=(v,L,b,R)=>h(`translate(${v} ${L}) rotate(${b})`,u("M-7 -5Q0 -7 6 -4L13 -1Q16 1 15 4Q3 5.4 -7 4Z",R?"#3B3E4B":"#292C35")+p("M-5.6 2.55Q4 3 14 2.3",R?"#FCF4DF":"#D2CFC6",2.7)+p("M2 -3.4l-1.3 2M6 -2l-1 1.4","#797D8B",1.15));if(l){if(e<=.01||e>=14.99)return bt(t,0,o);const[v,L,b,R,W,i1,h1]=C([[0,80,89,82,68,86,40,0],[1,76,97,81,76,89,52,13],[2,69,96,84,82,103,62,47],[3,60,88,82,97,107,72,104],[4,57,77,81,102,102,71,142],[5,66,73,83,103,96,71,169],[6,74,77,78,103,94,70,205],[7,96,84,73,103,59,71,254],[8,98,98,70,101,54,73,292],[9,88,102,69,89,57,63,327],[10,77,102,72,83,75,56,355],[11,71,100,81,81,96,55,376],[12,72,95,83,74,98,49,373],[13,75,91,82,69,92,43,367],[14,78,89,82,67,87,40,362],[15,80,91,84,69,90,42,363]]),T=c(1,4)*(1-c(8,11)),j=Math.atan2(b-v,L-R)*180/Math.PI,G=1-.12*T,K=h(`translate(${W} ${i1}) rotate(${h1}) scale(${G}) translate(-56 -36)`,Et(t,o,e>2.48&&e<10.8)),t1=Math.hypot(b-v,R-L),N=15.5-.65*T,n1=h(`translate(${v} ${L}) rotate(${j})`,k(`M0 0V${-t1}`,f,N*2-3.6)+p("M-12 -2Q0 3 12 -2",r,3.4)+p("M-10 4Q1 9 10 4","#262837",4.7)+p(`M-12 ${-t1} q8 10 24 0`,r,5.6)+p("M-8 -12l-2 4 M8 -12l2 4",r,1.8)),_=y1=>{const[B1,x1,b1,G1,nt]=C(y1?[[0,70,102,65,113,0],[1,69,101,59,113,0],[2,63,102,49,113,0],[3,48,101,36,106,28],[4,42,84,30,78,83],[5,49,68,39,55,106],[6,58,65,51,49,139],[6.46,68,61,83,51,178],[7,100,65,93,45,193],[8,107,81,116,65,234],[9,103,95,109,84,285],[10,79,109,59,109,341],[11,70,108,55,108,341],[12,65,107,51,108,378],[13,66,102,56,110,373],[14,68,101,62,112,366],[15,69,102,64,113,360]]:[[0,97,98,91,113,0],[1,98,102,92,113,0],[2,91,102,82,113,0],[3,75,96,67,110,12],[4,68,86,58,98,50],[5,75,69,82,54,131],[6,96,66,106,55,211],[7,109,77,124,75,270],[8,111,90,128,99,320],[9,105,94,116,113,360],[10,98,91,110,113,360],[11,95,92,105,113,360],[12,93,94,101,113,360],[13,94,96,97,113,360],[14,95,97,94,113,360],[15,96,99,92,113,360]]),it=v+(y1?-1:1)*5*(1-T);return k(`M${it} ${L-1}L${B1} ${x1}L${b1} ${G1-2}`,y1?"#2C2F3A":"#21232C",11.6)+M(b1,G1,nt,y1)},U=y1=>{const[B1,x1,b1,G1,nt]=C(y1?[[0,68,86,78,74,40],[1,68,93,83,87,62],[2,75,101,90,104,96],[3,82,109.25,98,108,81],[4,85,109.25,73,104,-52],[5,75,107,61,101,-67],[6,68,103,63,91,-28],[7,73,97,85,88,48],[8,77,95,91,88,57],[9,79,96,94,92,72],[10,74,96,89,91,67],[11,71,96,86,88,59],[12,68,91,81,82,48],[13,68,86,79,74,41],[14,68,85,78,73,40],[15,69,86,79,74,40]]:[[0,102,82,116,66,43],[1,103,86,117,79,64],[2,103,95,114,102,109],[3,101,99,112,106,98],[4,97,101,109,104,86],[5,99,100,111,98,69],[6,95,98,105,88,47],[7,91,94,103,85,53],[8,92,90,105,83,56],[9,90,81,103,74,55],[10,94,81,108,73,54],[11,102,84,116,79,62],[12,104,83,120,74,49],[13,102,81,118,69,45],[14,101,81,116,66,42],[15,103,81,119,68,43]]),it=b+(y1?-1:1)*(10-6*T),Lt=y1?c(1,2.7)*(1-c(4,6)):0,mt=`M${it} ${R+2} Q${B1-(y1?6:0)} ${x1+4*Lt} ${B1} ${x1} Q${(B1+b1)/2} ${(x1+G1)/2+2*Lt} ${b1} ${G1}`,Ct=k(mt,y1?"#932D44":r,11.5),ut=w(b1,Math.min(G1,109-5*Math.max(0,Math.sin((nt-90)*Math.PI/180))),nt,y1);return[Ct,ut]},[$1,k1]=U(!1),p1=e<1.9||e>9.7,u1=c(3,5)*(1-c(6.7,8.2)),L1=u1?`<g opacity="${.68*u1}">${h(`rotate(${(e-5.6)*24} 80 82)`,p("M18 72Q27 25 80 21 M33 42Q45 27 62 22","#B67661",2.35))}</g>`:"",w1=c(3,4.3)*(1-c(7.1,8.3)),j1=w1?`<g opacity="${w1}">${p(`M${b-9} ${R-2}q9 10 18 0`,r,9)}</g>`:"",Z1=e>=3.3&&e<9;return`<g stroke-linecap="round" stroke-linejoin="round">${L1+_(!1)+$1+(p1?"":k1)+(Z1?"":_(!0))+(Z1?K+n1+_(!0)+j1:n1+K)+(p1?k1:"")+U(!0).join("")}</g>`}const[y,m,H,x,S]=C([[0,0,91,5,1,0],[1,-4,96,0,-1,-6],[1.9,3,91,13,.8,5],[2.22,3,91,13,.8,5],[3,-5,96,-3,-1,-7],[3.99,6.5,91,19,-4,7],[4.65,6.5,91,19,-4,7],[5,4.8,92,17,-4.5,5],[6,-1.4,98,10,-2,0],[7,0,92,25,3,9],[9,0,91,21,2,7],[12,0,91,22,2,8],[13,3,95,13,1,3],[14,1,97,4,-2,-3],[15,0,91,5,1,0]]),z=a==null?(e-7)/6:a/98,E=Math.sin(2*Math.PI*z),B=80+y,Y=m-Q*(1.3-2.2*Math.cos(4*Math.PI*z)),V=H*Math.PI/180,D=Math.cos(V),F=Math.sin(V),A=(v,L)=>[B+v*D-L*F,Y+v*F+L*D],[I,O]=A(0,-27),X=I+x+2.4,q=O-24+2*g,e1=v=>{const[L,b,R]=C(v?[[0,-15,0,0],[1,-14,0,0],[2,-21,0,10],[3,-18,0,0],[4,-22,0,33],[5,-21,0,25],[6,-17,0,12],[7,-22,3,32],[12,-18,6,21],[13,-23,2,21],[14,-13,3,11],[15,-15,0,0]]:[[0,11,0,0],[1,15,2,-3],[2,12,0,0],[3,12,0,0],[4,6,0,0],[5,5,0,0],[6,8,0,4],[7,17,4,-6],[12,14,3,0],[13,18,1,-7],[14,13,0,0],[15,11,0,0]]),W=((z+(v?.5:0))%1+1)%1,i1=d((W-.32)/.68),h1=16-98*W+98*i(i1),T=Math.sin(i1*Math.PI),j=$(R,W<.32?$(-5,22,i(W/.32)):22+25*Math.sin(2*Math.PI*i1)-27*i1,Q),G=v?65+3.4*g:91+4*c(.6,1.55),K=$($(G-B,L,c(5.35,6.85)),h1,Q),t1=B+K,N=113.35-$(b,10.4*T,Q)-(j>0?12.8:5.8)*Math.sin(Math.abs(j)*Math.PI/180),n1=B+(v?-5:5),_=Y-2,U=t1,$1=N-2,k1=U-n1,p1=$1-_,u1=Math.max(.01,Math.hypot(k1,p1)),L1=Math.sqrt(Math.max(0,13.75**2-u1*u1*.25))/u1,w1=n1+k1*.5+p1*L1,j1=Math.min(108,_+p1*.5-k1*L1),Z1=v?"#2C2F3A":"#22242F";return k(`M${n1} ${_}L${w1} ${j1}L${U} ${$1}`,Z1,11.6)+M(t1,N,j,v)},o1=h(`translate(${B} ${Y}) rotate(${H})`,u("M-18 5Q-20 -13 -16 -23 Q-8 -34 10 -28Q18 -25 18 -9L17 6 Q0 10 -18 5Z",f)+u("M-14 -27Q-28 -33 -27 -23Q-26 -14 -17 -12L-7 -25Z",r)+u("M-16 0 Q-2 5 17 1L16 6Q0 9 -17 4Z",r,0)+p("M12 -17 L13 -11 M8 -6L15 -6",r,1.8)+p("M4 -11h2 M9 -11h2 M14 -11h1.2","#F5DECD",2.25)),J=v=>{const L=v?g:P,[b,R]=A((v?-10:11)+(v?15*g:1*P),-21+(v?6:-2)*L),W=(v?1:-1)*Q*E,i1=v?b-4+W*4-3*Q:b+9-.5*W,h1=R+(v?15.5:10.8),T=v?i1+10+1.8*W-4*P:X+30.5-2.2*W+1*g,j=v?Math.max(h1-12,q+24):q+26+1.5*W-4*g,G=$(i1,b+17,L),K=$(h1,R-1,L),t1=$(T,b+34,L),N=$(j,R-4,L),n1=Math.atan2(t1-G,K-N)*180/Math.PI,_=k(`M${b} ${R} Q${G-4} ${K-3+3*L} ${G} ${K} L${t1} ${N}`,v?"#932D44":r,11.5),U=v?3.99:1.86,$1=e-U,k1=c(U-.12,U+.04)*(1-c(U+.23,U+(v?1.3:.69))),p1=L<.1?"":h(`translate(${t1} ${N}) rotate(${n1-90})`,`<g opacity="${.88*L}">${u("M1 -7Q-6 -12 -33 -10L-5 -7Z M0 6Q-6 11 -26 10L-5 7Z","#F88045",0)}
       ${p("M-5 -9 L-18 -10M-9 9H-15","#FFE4A6",1.2)}</g>`),u1=k1<.01?"":h(`translate(${t1} ${N}) rotate(${n1-90})`,`<g opacity="${k1}">${h(`translate(${10+d($1)*2} 0) scale(${v?1:.78} ${(v?1:.75)+.35*d($1)})`,u("M-12 -21L1 -11 L5 -15L4 -7L9 -7L5 -2L10 2L5 4L9 12L2 10L1 15L-10 20L-3 8L-2 -5Z","#FFBA43",.9,"#CC5528")+u("M-5 -12 Q9 0 -5 13L-1 4L-6 1L0 -3Z","#FFF7C6",0)+p("M-5 -21L-2 -18 M-1 21l2 -3","#F48B38",1.9))}</g>`),L1=(v?p1:"")+u1+w(t1,N,n1,v,L);return v?_+L1:{sleeve:_+p1,wrap:L1}},s1=Math.max(P,g),c1=s1<.05?"":`<g opacity="${s1*.82}">${u("M61 116L38 115L47 112L36 107Q49 107 61 116Z M34 113l-8 -2 5 4Z","#D19876",0)}</g>`,l1=Q>.01?`<g opacity="${.7*Q}">${p(`M${16+5*E} 70H46 M${10-4*E} 79H33 M25 89H41`,"#B67661",1.7)}</g>`:"",Q1=J(!1),a1=h(`translate(${X} ${q}) rotate(${S+1.8*E*Q}) translate(-56 -36)`,Et(t,s1<.16&&o,!1,s1));return`<g stroke-linecap="round" stroke-linejoin="round">${l1}${c1}${e1(!1)}${e1(!0)}${Q1.sleeve}${o1}${a1}${Q1.wrap}${J(!0)}</g>`}function G2(t,n,o,a){const l=a.tuck!=null?bt(t,a.tuck,o,0,!0):a.progress!=null?bt(t,a.progress,o,a.travel):z2(t,a.action==="walk"?a.phase:n*1.55,a.action,o);return`<g transform="translate(${a.x} ${a.y}) scale(${a.dir*.94} .94) translate(-80 -119)">${l}</g>`}const _t=(()=>{const t=new Map;function n(o,a){const l=(o?"it":"sa")+(a?1:0);if(!t.has(l)){const e="portraitToken";if(o){const s=wt("signature",a,e,0),r=s.split('id="'+e+'-it-head">')[1].trim().replace(/^<g transform="[^"]+">/,"").replace(/(?:\s*<\/g>){4}\s*$/,"");t.set(l,[s.slice(0,s.lastIndexOf("</defs>")+7),r])}else{const r=Vt(a?"happy":"signature",!1,e,0).split('id="'+e+'-s-head">')[1].replace(/(?:\s*<\/g>){2}\s*$/,"");t.set(l,["",r])}}return t.get(l)}return(o,a,l)=>n(o,a).map(e=>e.replaceAll("portraitToken",l))})();function O2(t,n,o){const a=t==="snack",l=(o%4+4)%4,e=Math.PI*l/2,s=Math.sin,r=Math.cos,f=(T,j)=>{const G=Math.max(0,Math.min(1,(l-T)/(j-T)));return G*G*(3-2*G)},d=(T,j,G,K)=>f(T,j)-f(G,K),i=d(.38,1.47,1.95,2.98),$=d(1.39,1.64,1.88,2.08),c=d(.35,.95,3.22,3.85),Q=c*(.5-.5*r(4*e)),P=a?d(1.47,1.87,2.9,3.47):c,g=a?P*s((l-1.62)*Math.PI*4):Q,h="#342833",u="#393445",p="#FFFBEC",k="#FFCA9D",C="#E5A779",w="#B8B0A4",M="url(#"+n+"-it-plaid)",y=O1.desk==="dark",m=(T,j,G=1)=>'<g transform="'+T+'" opacity="'+G+'">'+j+"</g>",H=(T,j,G,K=0)=>m("translate("+T+" "+j+") rotate("+K+")",G),x=(T,j,G=h,K=2.35)=>'<path d="'+T+'" fill="'+j+'" stroke="'+G+'" stroke-width="'+K+'"/>',S=(T,j,G=2)=>x(T,"none",j,G),z=(T,j)=>x(T,j,"none",0),E=(T,j,G,K,t1,N="none",n1=0)=>'<ellipse cx="'+T+'" cy="'+j+'" rx="'+G+'" ry="'+K+'" fill="'+t1+'" stroke="'+N+'" stroke-width="'+n1+'"/>',B=(T,j,G)=>S(T,h,G+4.6)+S(T,j,G);function Y(T,j){const G=x("M-19 1L-34 -7Q-47 -15 -46 -28L-46 -67Q-46 -77 -35 -77H-16Q-7 -77 -7 -67L-8 -49Q-8 -25 -17 -18Z","#424863")+z("M-42 -69Q-42 -73 -36 -73H-22Q-13 -73 -13 -67L-15 -40Q-19 -29 -27 -30Q-38 -34 -42 -46Z","#59647D")+S("M-42 -62V-67Q-42 -73 -35 -73H-26","#8891A3",2)+S("M-41 -53V-44Q-41 -38 -36 -35","#31394D",1.8),K=B("M0 4V20","#545970",9)+B("M-28 26Q0 11 28 26","#646E84",5.8)+[-26,26].map(t1=>E(t1,29,5.7,4.5,u,h,2)+E(t1,29,2,2,"#8893A9")).join("")+x("M-34 -7Q-35 -11 -27 -11H23Q32 -10 32 -5V1Q31 7 23 7H-25Q-36 6 -34 -7Z","#515A71")+S("M-29 1H21Q25 1 27 -2","#8994A8",2.5);return m("translate("+T+" 127) scale("+j+" 1)",G+K)}function V(T,j,G){const K=t1=>H(t1?-8:4,t1?-3:0,B("M-8 0L17 0Q22 0 24 6L28 23",G?t1?"#837E88":"#B9B4BC":t1?"#789BB8":"#A2C1D9",14)+S("M19 2L20 8L23 11",t1?"#615B70":"#817D90",1.6)+x("M20 18Q29 16 33 18L35 22Q44 22 44 29Q44 31 40 31H20Q17 29 20 18Z",G?"#385B52":"#655752")+z("M23 18H32L36 23H29Z",p)+S("M21 28H41","#FFF4DA",2.9));return m("translate("+T+" 124) scale("+j+" 1)",K(!0)+K(!1))}function D(T,j,G,K){return H(T,j,x("M-7 -3Q-5 -8 2 -7Q7 -7 7 -3L8 2Q6 9 -1 8Q-8 7 -7 -3Z",K)+S("M-5 0Q-3 -3 -1 -2","#AF6849",1.4),G)}const F=(T,j,G)=>H(T,j,x("M0 -8Q1 -1 6 0Q1 1 0 8Q-1 1 -6 0Q-1 -1 0 -8Z","#FFDA68","#BD7628",1.2),G),A=a?105:108,I=a?209:204,O=a?1:-1,X=1.1*s(e*2),q=a?i:c,e1=a?X-3*i+g*1.9:X+Q*3,o1=.8*r(2*e)+(a?i*2:Q*2.3),J=a?8*i:-7*c,[s1,c1]=_t(!0,P>.36||l>.09&&l<.19,n),l1=_t(!1,(a?l>1.58&&l<2.92:l>.65&&l<3.19)||l>3.66&&l<3.79,n)[1],Q1=c1.replace(/(<g id="[^"]+-it-eye-[01]")>/g,'$1 transform="translate(.4 '+(a?1.8+1.2*i:1.5)+')">').replace("M3 17 Q8 20 13 17","M2 17 Q8 "+(20.6+3*P)+" 14 17"),a1=m("translate("+(A+J*.6)+" "+(95+e1*.66)+") scale("+O+" 1)",x("M-26 -7Q-39 -9 -35 -20Q-32 -27 -14 -20L12 -13L15 -4Z","#F3E5CB")+x("M-25 27L-26 2Q-26 -10 -13 -12L11 -14Q22 -13 23 1L24 24Q4 32 -25 27Z",M)+x("M3 -9L17 -9L23 25L8 27Z","#FFF8E5")+S("M-3 -9L1 12M12 -6L15 3","#DDD1B5",1.8)+S("M-20 22Q-9 25 -3 22","#304640",2)),v=m("translate("+(A+J)+" "+(55+e1)+") scale("+O+" 1) rotate("+(a?3+6*i+2*g:6+5*c+2*Q)+") scale(1.27)",Q1+(a?E(8,18,4.5*$,2.7*$,"#76342C"):"")),L=H(I-q*5,95+o1*.62,x("M-24 27L-25 1Q-26 -13 -12 -14L17 -12Q27 -10 27 3L25 26Q7 32 -24 27Z",w)+z("M-21 19Q6 26 21 13L22 25Q7 29 -20 25Z","#948E89")+x("M-17 0H-5V9H-17Z","#325D54",h,1.5)+S("M-15 5H-7",p,2)),b=m("translate("+(I-9*q)+" "+(50+o1)+") rotate("+(-2-5*q+1.4*s(e*2))+") scale(-1.24 1.24) translate(-57 -39)",l1),R=E(A,157,56,5.7,y?"#00000065":"#392D4120")+E(I,157,56,5.7,y?"#00000065":"#392D4120");let W="",i1="",h1="";if(a){const T="M"+(186-4*i)+" "+(97+o1)+" Q"+(167-5*i)+" "+(117-19*i)+" "+(187-47*i)+" "+(118-39*i),j=186-47*i,G=117-39*i;W=B(T,w,14);const K=H(j-10,G-4,x("M-10 -2Q-7 -10 4 -8Q13 -5 9 4Q6 10 -5 7Q-13 4 -10 -2Z","#F3A632")+z("M-9 -2Q-6 -9 4 -6Q9 -5 9 0Q5 -4 -8 2Z","#FFE396")+S("M-4 -1L-3 2M1 -3L2 3M6 -2L6 1","#BF6926",1.4),-18*i);i1=H(I-13,119,x("M-15 -15L15 -15L12 -10L15 13L-14 13L-12 -9Z","#F16A4B")+S("M-12 -11H12M-12 10H12","#FFDD8D",2.3)+E(-3,0,7,6,"#F7B44C","#823E36",1.3)+E(3,1,6,5,"#FFDA7C","#823E36",1.3),7)+B("M"+(I+17)+" 98Q"+(I+28)+" 116 "+(I+4)+" 121",w,15)+D(I+1,121,5,C)+m("translate("+(j+3)+" "+G+") rotate("+(20*i-10)+")",x("M-6 -6H0V6H-6Z","#34758B",h,1.6))+m("translate(0 0)",K,1-f(1.71,1.9)+f(3.08,3.4))+D(j,G,-9,C)+B("M"+(A-17)+" 98 Q"+(A-19)+" 126 "+(A+9)+" "+(106-9*i),M,15)+D(A+11,103-9*i,20,k);const N=f(1.68,2.36);h1=m("translate(0 0)",F(158,29,-10)+F(150,11,16),d(1.2,1.55,2.28,2.65))+m("translate(0 0)",[0,1,2].map(n1=>E(132+N*(9+n1*3),78+N*N*(17+n1*6)-s(N*Math.PI)*n1*3,1.7,1.4,"#F3A632","#AE6635",.7)).join(""),d(1.65,1.8,2.19,2.38))}else{const T=A+21+3*Q-6*c,j=94+Q*4;W=B("M"+(I-20)+" "+(95+o1)+" Q160 "+(82-Q*4)+" "+(T-12)+" "+(j-3),"#918B83",12)+D(T-13,j-3,0,C),i1=B("M"+(A+14-3*c)+" "+(99+e1)+" Q"+(A+12)+" 120 "+(A-15)+" 119",M,15)+D(A-17,119,9,k)+B("M"+(I+15-5*c)+" "+(98+o1)+" Q185 "+(116-Q*9)+" "+(T+11)+" "+(j+3),w,15)+H(T+13,j+3,x("M-4 -7H3V7H-4Z","#4088A0",h,1.9),14)+H(T,j,x("M-8 3Q-11 -3 -5 -7Q2 -11 9 -4L12 2Q9 9 6 7Q3 12 0 7Q-4 10 -5 5Z",C)+S("M0 7L-2 3M6 7L4 2","#A66047",1.5),8+6*Q);const G=f(.54,3.5);h1=m("translate(151 "+(55-30*G)+") rotate(10) scale("+(.82+.09*s(4*e))+")",x("M0 9C-5 5 -15 -1 -10 -8Q-5 -13 0 -6Q5 -13 10 -8C15 -1 5 5 0 9Z","#F45379","#8F304F",2)+S("M-8 -5Q-6 -8 -4 -6","#FFC6DC",1.6),d(.44,.79,2.9,3.56))+m("translate(0 0)",F(53,40,-6)+F(64,19,13),c*.82)}return s1+'<g stroke-linecap="round" stroke-linejoin="round">'+R+Y(A,O)+Y(I,-1)+V(A,O,!0)+V(I,-1,!1)+W+a1+L+v+b+i1+h1+"</g>"}const q2={miso:"art/miso.webp",maple:"art/maple.webp",houfu:"art/houfu.webp",ittisak:"art/ittisak.webp",sardaar:"art/sardaar.webp",husam:"art/husam.webp",nasser:"art/nasser.webp",hello:"art/hello.webp",work:"art/work.webp",affection:"art/affection.webp",bed:"art/bed.webp",peek:"art/peek.webp"},M1=t=>document.getElementById(t),tt=["houfu","ittisak","sardaar","husam","nasser","miso","maple"],U1=t=>t[0].toUpperCase()+t.slice(1),N2=tt.slice(0,5),Ht=t=>t==="miso"||t==="maple",Y2={houfu:["#f8dfda","#492d39","#da735a"],ittisak:["#e0eddd","#273f3c","#67a380"],sardaar:["#e7e2f5","#35324b","#9884ca"],husam:["#dbedf9","#293e53","#68a0c7"],nasser:["#f9eacb","#483929","#d59a42"],miso:["#fae9ce","#453628","#cf9740"],maple:["#e2eee9","#283b39","#6aa58c"]},R2={people:"M15.7 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M15.8 3.5a4 4 0 0 1 0 7.1M12.7 7a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 1 1 7.6 0",moon:"M20.7 13.6A8.9 8.9 0 0 1 10.5 3.3a8.9 8.9 0 1 0 10.2 10.3Z",sun:"M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.6 1.6m12.4 12.4 1.6 1.6m0-15.6-1.6 1.6M5.8 18.2l-1.6 1.6",replay:"M3 5v6h6M3.3 11a9 9 0 1 1 1.8 6.5",pause:"M8.5 5v14m7-14v14",play:"M6 4 19 12 6 20Z",down:"m6 9 6 6 6-6",right:"m9 5 7 7-7 7",prev:"m11 5-7 7 7 7m-7-7h16",next:"m13 5 7 7-7 7m7-7H4",close:"m6 6 12 12M18 6 6 18",expand:"M14 4h6v6m0-6-6.2 6.2M10 20H4v-6m0 6 6.2-6.2",star:"m12 2 2.85 6.35 6.95.82-5.15 4.78 1.36 6.94L12 17.4l-6.04 3.5 1.39-6.95L2.2 9.17l6.95-.82Z",pointer:"M4 3 20 13l-7 1.2L9 20 4 3ZM15.5 3.5l-1 3M20.5 6 18 8"};function q1(t){return'<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path '+(t==="pause"?'stroke-width="3.5"':t==="play"?'fill="currentColor"':"")+' d="'+R2[t]+'"/></svg>'}const U2='<path fill="currentColor" d="M11 0Q12 10 21 11 12 12 11 22 9.5 12 1 11 9.5 10 11 0ZM25 16Q26 21 30 22 26 23 25 28 24 23 20 22 24 21 25 16Z"/>',X2=[""," end"].map(t=>'<svg class="shine'+t+'" aria-hidden="true" viewBox="0 0 32 30">'+U2+"</svg>").join(""),kt={signature:"Signature",happy:"Chill",break:"Break",fast:"Fast mode",dream:"Dreams",special:"Special scenes",together:"Together",desktop:"Desktop",ideas:"Fighter ideas"},r2={idle:"Idle",walk:"Walk",pat:"Pat",catch:"Greeting",sleep:"Sleep",work:"Work",peek:"Corner peek",bounce:"Bounce",gaze:"Follow pointer"},J1=[];function T1(t,n,o,a,l,e,s={}){const r={who:t,category:n,pose:o,title:a,detail:l,duration:e,show:0,people:[t],...s};return J1.push(r),r}function St(t,n){n.forEach(([o,a,l,e=0],s)=>T1(tt[s],t,t,o,a,l,{show:e}))}St("signature",[["Boxing guard","Houfu winks, tucks his chin and keeps his red wraps close to his cheeks.",4.05],["Phone check","Ittisak taps the screen, then glances up through his round glasses.",7.3],["Zen side-eye","Sardaar holds his palms together and sneaks a sideways glance.",8.38],["Backpack on","Husam adjusts his stance at the bus stop, both hands on his backpack.",4.05],["Doughnut delivery","Nasser walks over with a box for the team, nods and winks.",8.4,4.15]]);St("happy",[["Headphone nod","Hands in his pockets, Houfu nods to the beat.",5.46],["Lava lamp","Ittisak follows the glowing blue bubbles with his eyes.",5.24],["Big grin","Sardaar closes his eyes and breaks into a grin.",6.6],["Peace sign","Husam flashes a peace sign in his rust jacket.",4.8,1.4],["Focus!","Nasser delivers \u201CYou really need to FOCUS!\u201D one word at a time.",8.4,3.6]]);St("break",[["Gym guard","Houfu takes a training break in his mauve beanie and charcoal tank.",4.05],["Game time","Ittisak rocks the console as he plays from his chair.",6.8],["Mat nap","Sardaar settles on the blue mat and drifts into a daydream.",9.8],["GO 17","Husam boards the GO 17, rides upstairs and steps off on the return trip.",16.8,3.25],["Motorbike","Helmet on and jacket zipped, Nasser gives a quick nod from his bike.",8.4,2.5]]);function C1(t,n,o,a,l,e=3.2,s=0){return T1(t,n,o,a,l,e,{sprite:!0,show:s})}C1("miso","signature","gaze","Pointer watch","Follows the pointer with curious eyes.",4);C1("maple","signature","catch","Open arms","Opens both arms for a hug.",2.6,.37);C1("miso","happy","catch","Paw tap","Miso crouches and reaches out with one paw.",2.5,.44);C1("maple","happy","gaze","Curious look","Maple turns to follow the pointer.",4);C1("miso","break","sleep","Catnap","Miso curls up with a tail tucked around the nose.");C1("maple","break","sleep","Bear nap","Maple flops onto the pillow, belly down.");const _2=[["houfu","punch","Jab + cross","Houfu plants his feet for a quick one-two, dashes across and resets his guard."],["ittisak","skate","Skate spin","Ittisak takes off on skates, spins through the air and glides out."],["sardaar","leap","Persian pounce","Sardaar turns into a Persian cat, bounds through stars and changes back."],["husam","swim","Freestyle","Husam finishes a full stroke before gliding to a stop."],["nasser","ride","Motorbike ride","Nasser fires up his motorbike, accelerates and brakes at the other end."],["houfu","roll","Shoulder roll","One in five desktop calls starts with a roll, followed by a dash and a return to guard."]];_2.forEach(([t,n,o,a])=>T1(t,"fast",n,o,a,5.8,{motion:!0,wide:!0,show:n==="punch"?.58:.98}));C1("miso","fast","run","Cat dash","Miso bounds after the pointer at full speed.",2.8);C1("maple","fast","run","Bear run","Maple picks up speed with a bouncing run.",2.8);T1("ittisak","dream","dream","Thai beach caf\xE9","Ittisak opens a caf\xE9 by the sea and tastes his first bowl of noodles.",9.6,{wide:!0,size:[310,196],show:4.6});T1("sardaar","dream","break","Blue mat dream","A little dance party floats into Sardaar\u2019s dream. He smiles in his sleep.",9.8,{show:5,wide:!0});T1("husam","dream","dream","Beach volleyball","Husam sets the ball, leaps for a spike and celebrates on the sand.",8,{wide:!0,size:[340,196],show:3.65});T1("ittisak","special","graduation","Graduation","Ittisak raises his diploma as the confetti falls.",8,{wide:!0,size:[272,204],show:4});T1("ittisak","special","party","Make a wish","Friends gather around the cake. Ittisak blows out the candles and everyone cheers.",8,{wide:!0,size:[360,212],show:2.9});T1("ittisak","special","ice","On the ice","Ittisak lands four jumps, including a double, and spins at centre ice.",14,{wide:!0,size:[360,212],show:6.85});T1("sardaar","together","banter","Office banter","Sardaar declares thermodynamics boring. Husam looks him up and down before answering.",7.2,{people:["sardaar","husam"],wide:!0,size:[246,174],show:4.85});for(const[t,n,o]of[["snack","Snack break","Sardaar offers Ittisak a chip. They share a smile between bites."],["shoulders","Shoulder rub","Sardaar rubs Ittisak\u2019s shoulders after a long stretch at the desk."]])T1("ittisak","together",t,n,o,4,{people:["ittisak","sardaar"],wide:!0,size:[320,180],show:1.86,social:!0});const W2=["Guard down","Peace sign","Calm smile","Towel stretch","A wink","Paw tap","Bear hug"];tt.forEach((t,n)=>{const o=U1(t);C1(t,"desktop","idle","Idle",o+" settles in and blinks."),C1(t,"desktop","walk","Walk",o+" follows the pointer at an easy pace.",1.22),C1(t,"desktop","pat","Pat","Each pat brings another heart, up to three.",3.6,2.78),C1(t,"desktop","catch",W2[n],o+" greets you when the chase ends.",2,.38),t!=="nasser"&&(t==="sardaar"?T1(t,"desktop","break","Mat nap","Sardaar rests on his blue mat.",9.8):C1(t,"desktop","sleep","Sleep",o+" settles down for a nap after a quiet stretch.")),C1(t,"desktop","work","Work",t==="ittisak"?"Ittisak types at his desk, then looks up to greet you.":o+" settles in behind the laptop.",t==="ittisak"?5.2:3.2),C1(t,"desktop","peek","Corner peek",o+" peeks up from the bottom of the screen.",3.6,1.75),Ht(t)||C1(t,"desktop","bounce","Bounce","A call close by makes "+o+" bounce in place.",1.8,.18),["miso","maple","ittisak"].includes(t)&&C1(t,"desktop","gaze","Follow pointer",o+" looks around in sixteen directions.",4)});const K2=[["Roll counter","Slip under a high punch with a shoulder roll, then answer with a jab and cross.","roll"],["Skate feint","Glide into reach, spin away from the jab and skate back in for a quick tap.","skate"],["Pounce counter","Hold still in meditation, then spring over a low attack in cat form.","leap"],["Undertow","Swim under a straight punch and rise into a close uppercut.","swim"],["Paw parry","Time a quick paw tap to knock a punch aside.","catch"],["Bear hug","Catch a rushing opponent in a hug, then release them at a safe distance.","catch"]];K2.forEach(([t,n,o],a)=>{const l=tt.filter(s=>s!=="nasser")[a],e=J1.find(s=>s.who===l&&s.pose===o);J1.push({...e,category:"ideas",title:t,detail:n,wide:!0,idea:!0})});const J2={houfu:xt,ittisak:wt,sardaar:Vt,husam:Jt,nasser:f2},t5={houfu:[112,124],ittisak:[124,124],sardaar:[124,124],husam:[128,124],nasser:[162,157]},st=new Map,Zt=new Map,Bt={},a2=matchMedia("(prefers-reduced-motion: reduce)");let S1=!a2.matches,ct=1,et="light",e5=0;const gt=location.hash.slice(1);let m1=Object.hasOwn(kt,gt)?gt:"signature",g1=tt.includes(gt)?gt:"",K1="idle",D1=[],Qt=0,V1=null,dt=0,ft=0,lt=null;const Tt=(t,n)=>(t%n+n)%n;function o5(t){if(!Bt[t]){const n=Bt[t]=new Image;n.onload=()=>{for(const o of st.values())o.d.sprite&&(o.cache="");rt()},n.src=q2[t]}return Bt[t]}function s5(t,n){const{who:o,pose:a,duration:l}=t.d,e=t.ctx,s=($=l)=>Math.min(15,Math.floor(n%$/$*16)),r=s(),f=n/l,d=($,c,Q,P=0,g=0)=>{const h=o5($);h.complete&&h.naturalWidth&&e.drawImage(h,Q*240,c*192,240,192,P,g,240,192)},i=()=>d(o,0,s(3.2));switch(e.clearRect(0,0,240,192),a){case"idle":i();break;case"walk":d(o,1,r);break;case"gaze":d(o,5,r);break;case"run":d(o,2,s(.56));break;case"catch":n<.8&&o!=="sardaar"?d(o,3,s(.8)):i();break;case"bounce":d(o,0,r,0,n<.36?-12*Math.sin(Math.PI*n/.36):0);break;case"pat":i(),d("affection",Math.floor(n/1.2),s(1.2));break;case"work":o==="ittisak"?n<4?d(o,6,s(2)):d("hello",0,Math.min(15,Math.floor((n-4)*16/1.2))):(i(),d("work",0,r));break;case"sleep":d("bed",0,0),d(o,4,r,0,-13.5);break;case"peek":{const $=Math.min(1,Math.max(0,Math.sin(Math.PI*f)*1.6)),c=155-$*(o==="miso"?89:84);e.save(),e.beginPath(),e.rect(0,0,240,153),e.clip(),d(o==="miso"?"peek":o,0,r,0,c),e.restore(),e.fillStyle=et==="light"?"#92776595":"#fff9ea8c",e.fillRect(12,152,216,2);break}}}function r5(t,n,o){const a=t+n;if(!Zt.has(a)){const l=A2(),e=[];for(let s=0;s<348;s++)(s===16||s===190)&&D2(l,t,s===16?540:0,!0,n),e.push(E2(l,1/60,t));Zt.set(a,e)}return Zt.get(a)[Math.min(347,Math.floor(o*60))]}function a5(t,n,o,a){const l=t.who,e=r5(l,t.pose,o);return'<path d="M17 192H523" fill="none" stroke="currentColor" stroke-width="1.7" opacity=".2"/>'+(l==="ittisak"?wt("follow",a,n,o,e):{houfu:G2,sardaar:T2,husam:P2,nasser:v2}[l](n,o,a,e))}function vt(t,n){const{d:o,p:a,node:l}=t,e=Tt(n,o.duration),s=o.who,r=o.pose,f=(n+tt.indexOf(s)*.52+1.3)%3.67<.14,d=Math.floor(e*(o.motion?40:24));if(o.sprite){t.cache!==d&&(t.cache=d,s5(t,e));return}const $=o.motion||o.social||!!o.size||s==="nasser"||s==="sardaar"&&r==="break"||s==="husam"&&r==="happy"?d:f;t.cache!==$&&(l.innerHTML=o.motion?a5(o,a,e,f):o.social?O2(r,a,e):J2[s](r,f,a,e),t.cache=$),!o.size&&!o.motion&&Q2(a,{[s]:r},e)}const zt=new IntersectionObserver(t=>{for(const n of t){const o=st.get(n.target);o&&(o.visible=n.isIntersecting)}},{rootMargin:"80px"});function jt(t,n){const o="m"+ ++e5,a=document.createElement("div");a.className="surface",a.setAttribute("aria-hidden","true");const[l,e]=n.motion?[540,218]:n.size||t5[n.who]||[240,192];a.innerHTML=n.sprite?'<canvas width="240" height="192"></canvas>':'<svg class="'+(n.who==="husam"&&n.pose==="break"?"bus":"")+'" viewBox="0 0 '+l+" "+e+'" xmlns="http://www.w3.org/2000/svg"></svg>',t.appendChild(a);const s=a.firstElementChild,r={p:o,node:s,d:n,host:t,visible:!0,cache:"",ctx:n.sprite?s.getContext("2d"):null};return st.set(t,r),zt.observe(t),r}function Gt(t){st.delete(t),zt.unobserve(t)}function rt(){if(V1){vt(V1,dt);const t=Tt(dt,V1.d.duration);M1("time").value=t,M1("clock").textContent=t.toFixed(1)+" s";return}for(const t of st.values())(t.visible||!S1||t.cache==="")&&vt(t,ft+(Nt?0:t.d.show))}function n2(t){if(S1&&!document.hidden&&(lt===null&&(lt=t),t-lt>=1e3/42-1)){const n=Math.min(.1,(t-lt)/1e3)*ct;lt=t,V1?dt+=n:ft+=n,rt()}S1&&!document.hidden&&(Pt=requestAnimationFrame(n2))}function Ot(t,n){const[o,a,l]=Y2[n];t.dataset.who=n,t.style.setProperty("--wash",et==="dark"?a:o),t.style.setProperty("--tone",l)}function It(t){return t.people.map(U1).join(" & ")}function Wt(t,n,o=!1){const a=document.createElement("button"),l=t.who,e=Ht(l)&&!g1&&M1("gallery").classList.contains("seven"),s=kt[t.category];let r=g1||t.category==="special"||t.category==="together"||t.idea?t.title:U1(l),f=g1||t.category==="special"||t.category==="together"||t.idea?t.detail:t.title;e&&(f=t.detail),o&&(r=U1(l));const d=t.idea?U1(l)+(Ht(l)?" \xB7 Helper":""):g1?s:t.category==="together"?It(t):t.category==="special"?U1(l):"";Ot(a,l),a.className="tile"+(e?" pet":"")+(t.wide?" wide":"")+(t.size&&["dream","special"].includes(t.category)?" full":""),a.setAttribute("aria-label",o?"Change "+U1(l)+"\u2019s pose":It(t)+" \xB7 "+t.title+(t.idea?" \xB7 Fighter idea":"")),a.innerHTML='<div class="art">'+(t.wide||o||t.pose==="peek"?"":X2)+'</div><span class="expand">'+q1("expand")+'</span><span class="foot">'+(d?'<span class="meta">'+d+"</span>":"")+'<span class="titleline"><span class="name">'+r+"</span>"+q1("right")+'</span><span class="desc">'+f+"</span></span>";const i=a.querySelector(".art");if(jt(i,t),o){let $=0;a.onclick=()=>{$=($+1)%3;const c=J1.find(P=>P.who===l&&P.category===["signature","happy","break"][$]);Gt(i),i.replaceChildren();const Q=jt(i,c);vt(Q,ft+c.show)}}else a.onclick=()=>yt(n);return a}function At(t){return"<em>"+t+'<svg aria-hidden="true" viewBox="0 0 104 12" preserveAspectRatio="none"><path d="M3 9 Q46 -1 101 5 Q67 4 44 10" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></em>'}function Dt(t,n,o){const a=document.createElement("button");return a.textContent=t,a.setAttribute("aria-pressed",String(o)),a.onclick=n,a}function $t(){const t=M1("gallery"),n=M1("modes"),o=M1("extras");zt.disconnect(),st.clear(),ft=0,Nt=!1,t.replaceChildren(),n.replaceChildren(),o.replaceChildren(),M1("filter").value=g1,n.classList.toggle("short",!!g1),M1("heading").innerHTML=g1?At(U1(g1)):m1==="ideas"?"Fighter "+At("ideas"):"Chibi "+At("friends");for(const[s,r]of Object.entries(kt)){const f=Dt(r,()=>{m1=s,$t(),M1("modes").querySelector("[aria-pressed=true]").focus({preventScroll:!0})},m1===s);s==="ideas"&&f.insertAdjacentHTML("afterbegin",q1("star")),n.appendChild(f)}let a="Choose a card to enlarge the animation and scrub through the poses.";if(g1){const s=new Set;D1=J1.filter(f=>{if(!f.people.includes(g1))return!1;const d=f.who+"-"+f.pose;return f.idea?!0:s.has(d)?!1:(s.add(d),!0)});const r=Dt("\u2190 All characters",()=>{g1="",$t(),window.scrollTo(0,0)},!1);o.replaceChildren(r),o.className="sub"}else if(D1=J1.filter(s=>s.category===m1),m1==="desktop"){o.className="sub";for(const[s,r]of Object.entries(r2))o.appendChild(Dt(r,()=>{K1=s,$t(),M1("extras").querySelector("[aria-pressed=true]").focus({preventScroll:!0})},K1===s));D1=D1.filter(s=>s.pose===K1||s.who==="sardaar"&&K1==="sleep"&&s.pose==="break"),K1==="sleep"&&(a="Nasser stays awake. The other six settle down for a nap."),K1==="gaze"&&(a="Miso, Maple and Ittisak track the pointer in sixteen directions.")}else m1==="ideas"?(o.className="",o.textContent="These are proposed abilities. Each animation shows the original behaviour that inspired the move.",a="Choose a card to watch the move that inspired each idea."):m1==="together"?a="Tap any friend on the shared ledge to cycle through their poses.":m1==="fast"&&(a="Open a move and select 0.5\xD7 to study the takeoff and landing.");o.hidden=!o.childNodes.length;const l=D1.length===7&&!g1&&m1!=="ideas";t.className=l?"seven":g1?"char":"";let e=g1?3:D1.length<=3?D1.length:m1==="fast"?2:m1==="ideas"||D1.length===6?3:D1.length===4?4:5;if(t.style.setProperty("--cols",e),D1.forEach((s,r)=>t.appendChild(Wt(s,r))),!g1&&m1==="together"){const s=document.createElement("div");s.className="ledge",s.setAttribute("aria-label","Shared ledge"),N2.forEach(r=>s.appendChild(Wt(J1.find(f=>f.category==="signature"&&f.who===r),0,!0))),t.appendChild(s)}M1("help").innerHTML=q1("pointer")+a,Yt(),rt()}function yt(t){Qt=Tt(t,D1.length);const n=D1[Qt],o=M1("movie");V1&&Gt(o),o.replaceChildren(),o.className="movie"+(n.wide?" wide":""),Ot(o,n.who),M1("eyebrow").textContent=It(n)+" \xB7 "+kt[n.category],M1("sceneTitle").textContent=n.title,M1("story").textContent=n.detail;const a=M1("allPoses");a.hidden=!!g1||n.people.length>1,a.hidden||(a.textContent="See all of "+U1(n.who)+"\u2019s behaviours",a.onclick=()=>{pt(),g1=n.who,$t(),window.scrollTo(0,0),M1("filter").focus({preventScroll:!0})}),M1("where").textContent=Qt+1+" / "+D1.length,M1("time").max=String(n.duration-.001),V1=jt(o,n),dt=S1?0:n.show,M1("viewer").open||M1("viewer").showModal(),Yt(),rt()}function pt(){Gt(M1("movie")),V1=null,M1("movie").replaceChildren(),M1("viewer").open&&M1("viewer").close(),Yt(),rt()}function qt(){for(const t of document.querySelectorAll(".play")){const n=S1?"Pause":"Play";t.innerHTML=q1(S1?"pause":"play")+"<span>"+n+"</span>",t.setAttribute("aria-label",n),t.title=n}for(const t of document.querySelectorAll(".speed"))t.setAttribute("aria-pressed",String(ct!==1)),t.textContent=ct===1?"1\xD7":"0.5\xD7",t.title=ct===1?"Play at half speed":"Play at normal speed",t.setAttribute("aria-label",t.title);M1("night").innerHTML=q1(et==="light"?"moon":"sun"),M1("night").setAttribute("aria-pressed",String(et==="dark"))}let Pt=0;function at(t){S1=t,lt=null,cancelAnimationFrame(Pt),qt(),rt(),S1&&!document.hidden&&(Pt=requestAnimationFrame(n2))}function n5(){V1?dt=0:(ft=0,Nt=!0),at(!0)}for(const t of["mainTools","detailTools"]){const n=M1(t);n.innerHTML='<button class="tool restart" title="Replay" aria-label="Replay">'+q1("replay")+'</button><button class="tool speed"></button><button class="tool play"></button>',n.querySelector(".restart").onclick=n5,n.querySelector(".play").onclick=()=>at(!S1),n.querySelector(".speed").onclick=()=>{ct=ct===1?.5:1,qt()}}M1("night").onclick=()=>{et=O1.desk=et==="light"?"dark":"light",document.documentElement.toggleAttribute("data-dark",et==="dark"),document.querySelectorAll("[data-who]").forEach(t=>Ot(t,t.dataset.who));for(const t of st.values())t.cache="";qt(),rt()};M1("people").innerHTML=q1("people");M1("chevron").innerHTML=q1("down");M1("filter").appendChild(new Option("All characters",""));for(const t of tt)M1("filter").appendChild(new Option(U1(t),t));M1("filter").onchange=()=>{g1=M1("filter").value,$t(),window.scrollTo(0,0)};M1("close").innerHTML=q1("close");M1("close").onclick=pt;M1("viewer").oncancel=t=>{t.preventDefault(),pt()};M1("viewer").onclick=t=>{if(t.target!==M1("viewer"))return;const n=t.target.getBoundingClientRect();(t.clientX<n.left||t.clientX>n.right||t.clientY<n.top||t.clientY>n.bottom)&&pt()};for(const t of["prev","next"])M1(t).innerHTML=q1(t),M1(t).onclick=()=>yt(Qt+(t==="prev"?-1:1));M1("time").oninput=t=>{dt=Number(t.target.value),at(!1)};document.addEventListener("keydown",t=>{["SELECT","INPUT"].includes(t.target.tagName)||(V1&&["ArrowLeft","ArrowRight"].includes(t.key)&&(t.preventDefault(),yt(Qt+(t.key==="ArrowRight"?1:-1))),t.code==="Space"&&t.target.tagName!=="BUTTON"&&(t.preventDefault(),at(!S1)))});document.addEventListener("visibilitychange",()=>at(S1));a2.addEventListener("change",t=>at(!t.matches));let Nt=!1;function i2(t){return t.who==="nasser"&&t.category==="happy"?"focus":[t.who,t.category,t.pose].join("-")}function i5(){return V1?i2(V1.d):g1||(m1==="desktop"?"desktop-"+K1:m1==="signature"?"":m1)}function Yt(){const t=i5();location.hash.slice(1)!==t&&history.replaceState(null,"",location.pathname+location.search+(t?"#"+t:""))}function l2(){const t=location.hash.slice(1),n=J1.find(a=>i2(a)===t);V1&&pt(),g1=tt.includes(t)?t:"",m1=n?n.category:Object.hasOwn(kt,t)?t:t.startsWith("desktop-")?"desktop":"signature";const o=n?n.pose:t.slice(8);K1=m1==="desktop"&&o==="break"?"sleep":Object.hasOwn(r2,o)?o:"idle",$t(),n&&D1.includes(n)&&yt(D1.indexOf(n)),window.scrollTo(0,0)}const Kt='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 14.5 14.5 9.5M10 7 13 4a4.95 4.95 0 0 1 7 7l-3 3M7 10l-3 3a4.95 4.95 0 0 0 7 7l3-3"/></svg>';for(const t of["copyPage","copyScene"]){const n=M1(t);n.innerHTML=Kt;let o;n.onclick=async()=>{const a=location.href;try{await navigator.clipboard.writeText(a),n.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5 11-11"/></svg>',n.setAttribute("aria-label","Link copied"),clearTimeout(o),o=setTimeout(()=>{n.innerHTML=Kt,n.setAttribute("aria-label",n.title)},1700)}catch{prompt("Copy this link",a)}}}addEventListener("hashchange",l2);l2();at(S1);})();
