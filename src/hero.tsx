export function Sky(){
 return <svg aria-hidden className="sky" viewBox="0 0 490 260" preserveAspectRatio="xMaxYMax meet">
 <defs>
 <linearGradient id="ground" x2="0" y2="1"><stop stopColor="#37338b"/><stop offset="1" stopColor="#191951"/></linearGradient>
 <radialGradient id="glow"><stop stopColor="#a099ff" stopOpacity=".84"/><stop offset="1" stopColor="#827afe" stopOpacity="0"/></radialGradient>
 <linearGradient id="tube" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#fff"/><stop offset=".42" stopColor="#e5edff"/><stop offset=".44" stopColor="#b6b3ff"/><stop offset="1" stopColor="#7774db"/></linearGradient>
 <linearGradient id="sun" x1="0" x2=".3" y1="0" y2="1"><stop stopColor="#fff3be"/><stop offset="1" stopColor="#ff976f"/></linearGradient>
 </defs>
 <circle cx="317" cy="153" r="198" fill="url(#glow)"/>
 {Array.from({length:56},(_,i)=><circle key={i} cx={70+(i*119)%412} cy={9+(i*i*19)%163} r={i%4===0?1.3:.62} fill="white" opacity={.25+i%7/10}/>)}
 <g fill="none" stroke="#cecaff" strokeWidth=".75" opacity=".68"><path d="M5 184 Q239 -3 478 79" strokeDasharray="4 6"/><path d="M85 224 Q379 173 463 -18"/><path d="M163 74L183 45 217 51 242 24" opacity=".5"/></g>
 {[[217,51],[183,45],[163,74],[242,24],[424,79],[133,104]].map(([x,y])=><circle key={x} cx={x} cy={y} r="2.3" fill="#fffad3"/>)}
 {[[142,47],[389,57],[265,75],[451,133],[70,164],[199,125]].map(([x,y],i)=><path key={x} fill="#fffde0" transform={'translate('+x+' '+y+') scale('+(i%2?.64:1)+')'} d="M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9"/>)}
 <g transform="translate(308 43) rotate(-22)"><circle r="23" fill="url(#sun)"/><path d="M-22 -5 Q-70 8 0 8T22 -5" fill="none" stroke="#ffdfbf" strokeWidth="4"/><path d="M-17 13Q0 18 17 13" fill="none" stroke="#df7a68" strokeWidth="2" opacity=".6"/></g>
 <path d="M68 242 179 166 212 189 269 142 319 175 405 122 437 150 462 132 510 166V265H35Z" fill="#9692f2"/>
 <path d="M133 244 229 191 290 215 396 150 435 183 500 136V260H101Z" fill="#6866c8"/>
 <path d="M70 260 245 212 301 224 382 195 430 206 500 169V260Z" fill="#46439e"/>
 <path d="M0 260Q207 199 302 219T504 192V260Z" fill="url(#ground)"/>
 <g fill="#282870">{[[463,222,1.1],[435,227,.67],[407,224,.44],[157,238,.57],[203,231,.78],[183,228,.43],[139,245,.35],[488,213,.74]].map(([x,y,s])=><path key={x} transform={'translate('+x+' '+y+') scale('+s+')'} d="M0 -86L-12 -52H-6L-18 -30H-10L-22 -6H-3V8H3V-6H22L10 -30H18L6 -52H12Z"/>)}</g>
 <ellipse cx="311" cy="240" rx="86" ry="7" fill="#181949" opacity=".65"/>
 <g transform="translate(311 154)"><path d="M-3 0L-46 84M4 0L46 84M0 0V90" stroke="#16183c" strokeWidth="9" strokeLinecap="round"/><path d="M-4 9L-39 75M5 8L39 75M-1 13V76" stroke="#ffc37c" strokeWidth="4"/><path d="M-24 47L0 54 26 47" stroke="#7b78c9" strokeWidth="3" fill="none"/>
 <rect x="-5" y="-36" width="10" height="41" fill="#16183c"/><rect x="-14" y="-6" width="28" height="14" rx="5" fill="#242559"/>
 <g transform="translate(0 -25) rotate(-28)"><rect x="-91" y="-5" width="39" height="10" rx="2" fill="#151942"/><rect x="-95" y="-9" width="9" height="18" rx="2" fill="#ffbc7b"/><rect x="-74" y="-12" width="35" height="24" rx="3" fill="#343564"/>
 <path d="M-55 -16L69 -25V25L-55 16Z" fill="url(#tube)"/><path d="M-55 -16H-43V16H-55ZM-8 -19H5V19H-8ZM46 -23H53V23H46Z" fill="#29275c"/>
 <rect x="60" y="-29" width="18" height="58" rx="4" fill="#282554"/><rect x="69" y="-29" width="8" height="58" rx="2" fill="#ffbe78"/>
 <rect x="-26" y="-31" width="40" height="7" rx="2" fill="#191a49"/><rect x="-13" y="-25" width="5" height="8" fill="#191a49"/></g>
 <circle cy="-6" r="10" fill="#171b41"/><circle cy="-6" r="5" fill="#ffcb85"/></g>
 </svg>
}
