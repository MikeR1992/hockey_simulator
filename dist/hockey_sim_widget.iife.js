globalThis.__HOCKEY_SIM_INLINE_CSS__=":root {\n  --bg: #0f172a;\n  --surface: #1e293b;\n  --surface-alt: #0b1220;\n  --border: #334155;\n  --text: #f8fafc;\n  --muted: #94a3b8;\n  --blue: #2563eb;\n  --red: #dc2626;\n  --green: #10b981;\n  --amber: #f59e0b;\n}\n\n* {\n  box-sizing: border-box;\n}\n\nbody {\n  margin: 0;\n  padding: 16px;\n  background: var(--bg);\n  color: var(--text);\n  font-family: system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif;\n  user-select: none;\n}\n\n.container {\n  max-width: 1140px;\n  margin: 0 auto;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.card {\n  background: var(--surface);\n  border: 1px solid var(--border);\n  border-radius: 12px;\n  overflow: hidden;\n}\n\n.card-pad {\n  padding: 14px 16px;\n}\n\n/* Broadcast Scoreboard */\n.scoreboard-grid {\n  display: grid;\n  grid-template-columns: 1fr auto 1fr;\n  align-items: center;\n  padding: 12px 18px;\n  gap: 16px;\n}\n\n.team-side {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n}\n\n.team-side.left {\n  padding-right: 16px;\n  border-right: 1px solid var(--border);\n}\n\n.team-side.right {\n  padding-left: 16px;\n  border-left: 1px solid var(--border);\n}\n\n.team-title-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-weight: 800;\n  font-size: 1rem;\n  letter-spacing: 0.04em;\n}\n\n.team-select {\n  background: var(--surface-alt);\n  color: var(--text);\n  border: 1px solid var(--border);\n  border-radius: 7px;\n  padding: 4px 10px;\n  font-weight: 800;\n  font-size: 0.92rem;\n  letter-spacing: 0.03em;\n  cursor: pointer;\n}\n\n.team-select:hover {\n  border-color: #64748b;\n}\n\n.team-dot {\n  width: 13px;\n  height: 13px;\n  border-radius: 999px;\n  display: inline-block;\n  border: 1px solid rgba(255, 255, 255, 0.28);\n  flex-shrink: 0;\n}\n\n.roster-sub {\n  font-size: 0.74rem;\n  color: var(--muted);\n  margin-top: 3px;\n}\n\n.sog-text {\n  font-size: 0.8rem;\n  color: var(--muted);\n  margin-top: 3px;\n  font-variant-numeric: tabular-nums;\n}\n\n.score-num {\n  font-size: 2.25rem;\n  font-weight: 800;\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n  font-variant-numeric: tabular-nums;\n  line-height: 1;\n}\n\n.clock-box {\n  text-align: center;\n}\n\n.clock-time {\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n  font-size: 1.3rem;\n  font-weight: 700;\n  font-variant-numeric: tabular-nums;\n}\n\n.status-pill {\n  display: inline-block;\n  margin-top: 4px;\n  padding: 2px 10px;\n  border-radius: 999px;\n  font-size: 0.72rem;\n  font-weight: 700;\n  letter-spacing: 0.05em;\n  text-transform: uppercase;\n  background: var(--surface-alt);\n  border: 1px solid var(--border);\n  color: var(--muted);\n}\n\n/* Control Bar */\n.control-strip {\n  padding: 8px 14px;\n  border-top: 1px solid var(--border);\n  background: var(--surface-alt);\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  font-size: 0.8rem;\n}\n\n.control-group {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n}\n\nbutton, select, input[type=\"text\"] {\n  background: var(--surface);\n  color: var(--text);\n  border: 1px solid var(--border);\n  border-radius: 7px;\n  padding: 5px 11px;\n  font-size: 0.8rem;\n}\n\nbutton, select {\n  cursor: pointer;\n}\n\nbutton:hover {\n  border-color: #64748b;\n}\n\n.btn-primary {\n  background: var(--blue);\n  border-color: var(--blue);\n  font-weight: 600;\n}\n\n.speed-group {\n  display: inline-flex;\n  border: 1px solid var(--border);\n  border-radius: 7px;\n  overflow: hidden;\n}\n\n.speed-group button {\n  border: 0;\n  border-radius: 0;\n  background: var(--surface);\n  color: var(--muted);\n  padding: 5px 9px;\n}\n\n.speed-group button.active {\n  background: var(--surface-alt);\n  color: var(--text);\n  font-weight: 700;\n}\n\n/* Roster Drawer */\n.drawer {\n  padding: 12px 16px;\n  border-top: 1px solid var(--border);\n  font-size: 0.8rem;\n}\n\n.drawer.hidden {\n  display: none;\n}\n\n.drawer-grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 16px;\n  margin-top: 8px;\n}\n\n.input-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin-bottom: 6px;\n}\n\n.input-row span {\n  width: 110px;\n  color: var(--muted);\n}\n\n.input-row input {\n  flex: 1;\n}\n\n/* Rink Canvas & 3D WebGL Viewport */\n.rink-wrap {\n  position: relative;\n  width: 100%;\n  aspect-ratio: 2 / 1;\n  border-radius: 8px;\n  overflow: hidden;\n  background: #09111f;\n}\n\n.three-mount {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n}\n\n.webgl-canvas {\n  width: 100%;\n  height: 100%;\n  display: block;\n  cursor: pointer;\n}\n\n.cam-hint-badge {\n  position: absolute;\n  bottom: 10px;\n  right: 12px;\n  padding: 4px 10px;\n  border-radius: 6px;\n  background: rgba(15, 23, 42, 0.82);\n  border: 1px solid rgba(148, 163, 184, 0.28);\n  color: #cbd5e1;\n  font-size: 0.73rem;\n  pointer-events: none;\n  z-index: 4;\n}\n\n.hidden-view {\n  display: none !important;\n}\n\ncanvas {\n  width: 100%;\n  height: 100%;\n  display: block;\n  border-radius: 8px;\n  cursor: pointer;\n}\n\n.rink-footer {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: space-between;\n  gap: 8px;\n  padding-top: 8px;\n  margin-top: 8px;\n  border-top: 1px solid var(--border);\n  font-size: 0.78rem;\n  color: var(--muted);\n}\n\n/* Bottom Grid */\n.bottom-grid {\n  display: grid;\n  grid-template-columns: 7fr 5fr;\n  gap: 12px;\n}\n\n@media (max-width: 860px) {\n  .bottom-grid, .drawer-grid {\n    grid-template-columns: 1fr;\n  }\n}\n\n.inspector-head {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding-bottom: 10px;\n  border-bottom: 1px solid var(--border);\n}\n\n.role-badge {\n  width: 30px;\n  height: 30px;\n  border-radius: 999px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  font-weight: 800;\n  font-size: 0.82rem;\n}\n\n.pills {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 5px;\n}\n\n.pill-btn {\n  padding: 3px 8px;\n  border-radius: 6px;\n  font-size: 0.75rem;\n  color: #fff;\n  border: none;\n  opacity: 0.78;\n}\n\n.pill-btn.active {\n  opacity: 1;\n  outline: 2px solid var(--amber);\n  font-weight: 700;\n}\n\n.utility-box {\n  background: var(--surface-alt);\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  padding: 10px 12px;\n  margin: 10px 0;\n  font-size: 0.78rem;\n}\n\n.utility-bars {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 10px;\n  margin-top: 8px;\n}\n\n.bar-track {\n  height: 8px;\n  border-radius: 999px;\n  background: var(--surface);\n  border: 1px solid var(--border);\n  overflow: hidden;\n  margin-top: 4px;\n}\n\n.bar-fill {\n  height: 100%;\n  transition: width 0.1s linear;\n}\n\n.sliders-grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 10px 18px;\n  font-size: 0.78rem;\n}\n\n@media (max-width: 560px) {\n  .sliders-grid, .utility-bars {\n    grid-template-columns: 1fr;\n  }\n}\n\ninput[type=\"range\"] {\n  width: 100%;\n  accent-color: var(--blue);\n  cursor: pointer;\n}\n\n.pbp-feed {\n  max-height: 245px;\n  min-height: 185px;\n  overflow-y: auto;\n  font-size: 0.8rem;\n}\n\n.pbp-row {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  padding: 5px 0;\n  border-bottom: 1px solid rgba(51, 65, 85, 0.55);\n  color: var(--muted);\n}\n\n.pbp-row.highlight {\n  color: var(--text);\n  font-weight: 600;\n}\n\n/* ==========================================================================\n   Main Menu, Game Mode Header Crests, Period Indicator & Box Score Modal\n   ========================================================================== */\n\n.hidden {\n  display: none !important;\n}\n\n.team-crest-sm {\n  width: 34px;\n  height: 34px;\n  object-fit: contain;\n  flex-shrink: 0;\n  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));\n}\n\n.game-team-label {\n  font-weight: 800;\n  font-size: 1.02rem;\n  letter-spacing: 0.03em;\n}\n\n.venue-tag {\n  display: inline-block;\n  padding: 1px 6px;\n  border-radius: 4px;\n  font-size: 0.65rem;\n  font-weight: 700;\n  letter-spacing: 0.06em;\n  background: rgba(148, 163, 184, 0.16);\n  color: #cbd5e1;\n  vertical-align: middle;\n}\n\n.period-badge {\n  font-size: 0.72rem;\n  font-weight: 800;\n  letter-spacing: 0.08em;\n  color: #fbbf24;\n  text-transform: uppercase;\n  margin-bottom: 2px;\n}\n\n.period-splits-line {\n  font-size: 0.69rem;\n  color: var(--muted);\n  margin-top: 4px;\n  font-variant-numeric: tabular-nums;\n}\n\n/* Main Menu Screen */\n.menu-screen {\n  max-width: 1060px;\n  margin: 14px auto 28px;\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n}\n\n.menu-hero {\n  background: linear-gradient(145deg, #1e293b 0%, #0b1220 100%);\n  border: 1px solid var(--border);\n  border-radius: 14px;\n  padding: 24px 26px;\n  text-align: center;\n}\n\n.menu-hero h1 {\n  margin: 0;\n  font-size: 1.75rem;\n  font-weight: 900;\n  letter-spacing: 0.02em;\n}\n\n.menu-hero p {\n  margin: 8px auto 0;\n  max-width: 720px;\n  color: var(--muted);\n  font-size: 0.9rem;\n  line-height: 1.45;\n}\n\n.menu-grid {\n  display: grid;\n  grid-template-columns: 7fr 5fr;\n  gap: 16px;\n  align-items: stretch;\n}\n\n@media (max-width: 880px) {\n  .menu-grid {\n    grid-template-columns: 1fr;\n  }\n}\n\n.menu-card {\n  background: var(--surface);\n  border: 1px solid var(--border);\n  border-radius: 14px;\n  padding: 20px 22px;\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n  gap: 14px;\n}\n\n.menu-card h2 {\n  margin: 0;\n  font-size: 1.18rem;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\n.menu-pill {\n  font-size: 0.68rem;\n  padding: 2px 8px;\n  border-radius: 999px;\n  background: rgba(37, 99, 235, 0.22);\n  border: 1px solid rgba(96, 165, 250, 0.45);\n  color: #93c5fd;\n  text-transform: uppercase;\n  letter-spacing: 0.06em;\n}\n\n.matchup-picker-grid {\n  display: grid;\n  grid-template-columns: 1fr auto 1fr;\n  gap: 12px;\n  align-items: center;\n  background: var(--surface-alt);\n  border: 1px solid var(--border);\n  border-radius: 10px;\n  padding: 14px;\n}\n\n@media (max-width: 620px) {\n  .matchup-picker-grid {\n    grid-template-columns: 1fr;\n  }\n}\n\n.team-pick-box {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  text-align: center;\n  gap: 7px;\n}\n\n.team-crest-lg {\n  width: 68px;\n  height: 68px;\n  object-fit: contain;\n  filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.55));\n}\n\n.pick-roster-preview {\n  font-size: 0.73rem;\n  color: var(--muted);\n  line-height: 1.35;\n}\n\n.menu-options-row {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 10px;\n  font-size: 0.79rem;\n}\n\n@media (max-width: 560px) {\n  .menu-options-row {\n    grid-template-columns: 1fr;\n  }\n}\n\n.menu-options-row label {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  color: var(--muted);\n}\n\n.btn-lg {\n  padding: 11px 18px;\n  font-size: 0.94rem;\n  font-weight: 800;\n  border-radius: 9px;\n  letter-spacing: 0.02em;\n}\n\n.btn-success {\n  background: #059669;\n  border-color: #10b981;\n  color: #ffffff;\n}\n\n.btn-success:hover {\n  background: #047857;\n}\n\n.mehl-loader-box {\n  background: var(--surface-alt);\n  border: 1px solid var(--border);\n  border-radius: 9px;\n  padding: 10px 12px;\n  font-size: 0.77rem;\n}\n\n.mehl-json-area {\n  width: 100%;\n  min-height: 92px;\n  margin-top: 8px;\n  background: #070d19;\n  color: #e2e8f0;\n  border: 1px solid var(--border);\n  border-radius: 7px;\n  padding: 8px;\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n  font-size: 0.73rem;\n  resize: vertical;\n}\n\n/* Post-Game Final Box Score Modal */\n.modal-backdrop {\n  position: fixed;\n  inset: 0;\n  background: rgba(5, 10, 20, 0.80);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 18px;\n  z-index: 50;\n}\n\n.modal-card {\n  width: 100%;\n  max-width: 920px;\n  max-height: 90vh;\n  overflow-y: auto;\n  background: var(--surface);\n  border: 1px solid #475569;\n  border-radius: 14px;\n  padding: 20px 22px;\n  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);\n}\n\n.boxscore-header {\n  display: grid;\n  grid-template-columns: 1fr auto 1fr;\n  align-items: center;\n  gap: 14px;\n  padding-bottom: 14px;\n  border-bottom: 1px solid var(--border);\n}\n\n.box-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: 0.78rem;\n  margin-top: 6px;\n  font-variant-numeric: tabular-nums;\n}\n\n.box-table th,\n.box-table td {\n  padding: 5px 8px;\n  border-bottom: 1px solid rgba(51, 65, 85, 0.55);\n  text-align: right;\n}\n\n.box-table th:first-child,\n.box-table td:first-child {\n  text-align: left;\n}\n\n.box-table th {\n  color: var(--muted);\n  font-weight: 700;\n  background: rgba(11, 18, 32, 0.55);\n}\n\n.stars-strip {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 10px;\n  margin: 12px 0;\n}\n\n@media (max-width: 680px) {\n  .stars-strip {\n    grid-template-columns: 1fr;\n  }\n}\n\n.star-card {\n  background: var(--surface-alt);\n  border: 1px solid var(--border);\n  border-radius: 8px;\n  padding: 8px 11px;\n  font-size: 0.77rem;\n}\n";
(()=>{var H={W:200,H:100,CORNER_R:26,GOAL_LEFT_X:14,GOAL_RIGHT_X:186,GOAL_Y_MIN:43.2,GOAL_Y_MAX:56.8,SKATER_R:3.35,GOALIE_R:3.55,PUCK_R:.56},kt={center:{x:100,y:50,name:"Center Ice"},leftTop:{x:38,y:28,name:"Left Zone (Top Circle)"},leftBot:{x:38,y:72,name:"Left Zone (Bottom Circle)"},rightTop:{x:162,y:28,name:"Right Zone (Top Circle)"},rightBot:{x:162,y:72,name:"Right Zone (Bottom Circle)"},blueTop:{x:38,y:28,name:"Left Zone (Top Circle)"},blueBot:{x:38,y:72,name:"Left Zone (Bottom Circle)"},redTop:{x:162,y:28,name:"Right Zone (Top Circle)"},redBot:{x:162,y:72,name:"Right Zone (Bottom Circle)"}},ru=["blue","red","green","yellow","cyan","purple","black","white"],rt={blue:{label:"Team Blue",short:"BLUE",skater:2450411,goalie:1920728,helmet:1982639,pants:988970,hex:"#2563eb",goalieHex:"#1d4ed8",textHex:"#ffffff",strokeHex:"#ffffff",pillBorder:"transparent",lineRgba:"rgba(37, 99, 235, 0.34)",dotHex:"#2563eb"},red:{label:"Team Red",short:"RED",skater:14427686,goalie:12131356,helmet:10033947,pants:1579035,hex:"#dc2626",goalieHex:"#b91c1c",textHex:"#ffffff",strokeHex:"#ffffff",pillBorder:"transparent",lineRgba:"rgba(220, 38, 38, 0.34)",dotHex:"#dc2626"},green:{label:"Team Green",short:"GREEN",skater:1483594,goalie:1409085,helmet:1467700,pants:990996,hex:"#16a34a",goalieHex:"#15803d",textHex:"#ffffff",strokeHex:"#ffffff",pillBorder:"transparent",lineRgba:"rgba(22, 163, 74, 0.34)",dotHex:"#16a34a"},yellow:{label:"Team Yellow",short:"YELLOW",skater:15381256,goalie:13273604,helmet:10576391,pants:1841431,hex:"#eab308",goalieHex:"#ca8a04",textHex:"#0f172a",strokeHex:"#1e293b",pillBorder:"transparent",lineRgba:"rgba(202, 138, 4, 0.42)",dotHex:"#eab308"},cyan:{label:"Team Cyan",short:"CYAN",skater:440020,goalie:561586,helmet:947344,pants:988970,hex:"#06b6d4",goalieHex:"#0891b2",textHex:"#0f172a",strokeHex:"#ffffff",pillBorder:"transparent",lineRgba:"rgba(8, 145, 178, 0.38)",dotHex:"#06b6d4"},purple:{label:"Team Purple",short:"PURPLE",skater:9647082,goalie:8266446,helmet:7020968,pants:1577252,hex:"#9333ea",goalieHex:"#7e22ce",textHex:"#ffffff",strokeHex:"#ffffff",pillBorder:"transparent",lineRgba:"rgba(147, 51, 234, 0.34)",dotHex:"#9333ea"},black:{label:"Team Black",short:"BLACK",skater:2040877,goalie:1382689,helmet:1119259,pants:592655,hex:"#1f242d",goalieHex:"#151921",textHex:"#f8fafc",strokeHex:"#cbd5e1",pillBorder:"#475569",lineRgba:"rgba(30, 41, 59, 0.42)",dotHex:"#475569"},white:{label:"Team White",short:"WHITE",skater:16317180,goalie:15857145,helmet:14870768,pants:1976635,hex:"#f1f5f9",goalieHex:"#e2e8f0",secondaryHex:"#334155",textHex:"#0f172a",strokeHex:"#334155",pillBorder:"#94a3b8",lineRgba:"rgba(71, 85, 105, 0.38)",dotHex:"#f8fafc"}};function Vr(i,e=2450411){if(typeof i=="number")return i;if(typeof i!="string")return e;let t=i.trim();if(t.includes(",")){let s=t.split(",").map(r=>parseInt(r.trim(),10));if(s.length>=3&&s.slice(0,3).every(r=>!Number.isNaN(r))){let r=j(s[0],0,255),a=j(s[1],0,255),o=j(s[2],0,255);return r<<16|a<<8|o}}let n=t.replace(/^#/,"");return/^[0-9a-fA-F]{6}$/.test(n)?parseInt(n,16):e}function Wr(i,e=.82){let t=Math.max(0,Math.min(255,Math.round((i>>16&255)*e))),n=Math.max(0,Math.min(255,Math.round((i>>8&255)*e))),s=Math.max(0,Math.min(255,Math.round((i&255)*e)));return t<<16|n<<8|s}function Fo(i){return`#${(i>>>0).toString(16).padStart(6,"0")}`}function Uf(i){let e=(i>>16&255)/255,t=(i>>8&255)/255,n=(i&255)/255;return .299*e+.587*t+.114*n}function ko(i,e={}){if(!i)return rt.blue;let t=Vr(e.primary||e.hex||"#2563eb",2450411),n=e.goalie?Vr(e.goalie,Wr(t,.86)):Wr(t,.86),s=e.helmet?Vr(e.helmet,Wr(t,.76)):Wr(t,.76),r=e.pants?Vr(e.pants,988970):988970,a=Uf(t),o=a>.64,l=a<.14,c=t>>16&255,u=t>>8&255,h=t&255,d={label:e.label||e.name||String(i),short:(e.short||e.abbrev||String(i).slice(0,4)).toUpperCase(),skater:t,goalie:n,helmet:s,pants:r,hex:Fo(t),goalieHex:Fo(n),secondaryHex:e.secondary||e.secondaryHex||(o?"#1e293b":"#fbbf24"),textHex:e.textHex||(o?"#0f172a":"#ffffff"),strokeHex:e.strokeHex||(o?"#334155":"#ffffff"),pillBorder:o?"#94a3b8":l?"#475569":"transparent",lineRgba:o?"rgba(71, 85, 105, 0.40)":`rgba(${c}, ${u}, ${h}, 0.38)`,dotHex:l?"#64748b":Fo(t),logoUrl:e.logo||e.logoUrl||null};return rt[i]=d,d}function Ni(i,e){!i||!e||(i.assistTeam!==e.team&&(i.assistTeam=e.team,i.assistChain=[]),Array.isArray(i.assistChain)||(i.assistChain=[]),i.assistChain=i.assistChain.filter(t=>t!==e.id),i.assistChain.push(e.id),i.assistChain.length>3&&i.assistChain.shift())}function Et(i){return{overall:i,skating:i,shooting:i,passing:i,defense:i,iq:i}}function pi(i){return{overall:i,reflexes:i,positioning:i,reboundCtrl:i}}var ss={blue:{id:"blue",name:"TEAM BLUE",players:[{name:"Aragorn",role:"C",isCaptain:!0,num:9,race:"man",overall:95,model:"./models/aragorn.glb",title:`Center / Captain (6'4" Man \u2022 95 OVR)`,build:{heightFt:6.35,widthScale:.89,reachScale:1.03,mass:1.02,radius:3.3},ratings:Et(95)},{name:"Legolas",role:"F",isCaptain:!1,num:17,race:"elf",overall:93,model:"./models/legolas.glb",title:`Forward (6'1" Elf \u2022 93 OVR)`,build:{heightFt:6.05,widthScale:.79,reachScale:.98,mass:.85,radius:3.05},ratings:Et(93)},{name:"Frodo",role:"D",isCaptain:!1,num:4,race:"hobbit",overall:74,model:"./models/frodo.glb",title:`Defender (4'0" Hobbit \u2022 74 OVR)`,build:{heightFt:4,widthScale:.78,reachScale:.76,mass:.72,radius:2.75},ratings:Et(74)},{name:"Merry",role:"G",isCaptain:!1,num:30,race:"hobbit",overall:80,model:"./models/merry.glb",title:`Goalie (4'0" Hobbit \u2022 80 OVR)`,build:{heightFt:4,widthScale:.8,reachScale:.76,mass:.74,radius:3.55},ratings:pi(80)}]},red:{id:"red",name:"TEAM RED",players:[{name:"Boromir",role:"C",isCaptain:!0,num:19,race:"man",overall:93,model:"./models/boromir.glb",title:`Center / Captain (6'0" Man \u2022 93 OVR)`,build:{heightFt:6,widthScale:1.08,reachScale:1,mass:1.12,radius:3.45},ratings:Et(93)},{name:"Gimli",role:"F",isCaptain:!1,num:88,race:"dwarf",overall:93,model:"./models/gimli.glb",title:`Forward (5'0" Heavy Dwarf \u2022 93 OVR)`,build:{heightFt:5,widthScale:1.32,reachScale:.9,mass:1.32,radius:3.55},ratings:Et(93)},{name:"Pippin",role:"D",isCaptain:!1,num:7,race:"hobbit",overall:79,model:"./models/pippin.glb",title:`Defender (4'0" Hobbit \u2022 79 OVR)`,build:{heightFt:4,widthScale:.78,reachScale:.76,mass:.72,radius:2.75},ratings:Et(79)},{name:"Sam",role:"G",isCaptain:!1,num:35,race:"hobbit",overall:85,model:"./models/sam.glb",title:`Goalie (4'1" Hobbit \u2022 85 OVR)`,build:{heightFt:4.05,widthScale:.86,reachScale:.78,mass:.78,radius:3.55},ratings:pi(85)}]},green:{id:"green",name:"TEAM GREEN",players:[{name:"Theoden",role:"C",isCaptain:!0,num:11,race:"man",overall:86,title:`Center / Captain (6'0" Man \u2022 86 OVR)`,build:{heightFt:5.95,widthScale:1,reachScale:.99,mass:1,radius:3.35},ratings:Et(86)},{name:"Eomer",role:"F",isCaptain:!1,num:22,race:"man",overall:93,model:"./models/eomer.glb",title:`Forward (6'1" Man \u2022 93 OVR)`,build:{heightFt:6.12,widthScale:1.04,reachScale:1.01,mass:1.07,radius:3.4},ratings:Et(93)},{name:"Thorin",role:"D",isCaptain:!1,num:12,race:"dwarf",overall:91,title:`Defender (5'1" Dwarf \u2022 91 OVR)`,build:{heightFt:5.05,widthScale:1.25,reachScale:.91,mass:1.25,radius:3.5},ratings:Et(91)},{name:"Smeagol",role:"G",isCaptain:!1,num:1,race:"hobbit",overall:75,title:`Goalie (4'0" Hobbit \u2022 75 OVR)`,build:{heightFt:3.95,widthScale:.72,reachScale:.78,mass:.68,radius:3.55},ratings:pi(75)}]},yellow:{id:"yellow",name:"TEAM YELLOW",players:[{name:"Faramir",role:"C",isCaptain:!0,num:14,race:"man",overall:90,model:"./models/faramir.glb",title:`Center / Captain (6'1" Lean Man \u2022 90 OVR)`,build:{heightFt:6.05,widthScale:.9,reachScale:1,mass:.94,radius:3.25},ratings:Et(90)},{name:"Eowyn",role:"F",isCaptain:!1,num:18,race:"man",overall:88,model:"./models/eowyn.glb",title:`Forward (5'9" Shieldmaiden \u2022 88 OVR)`,build:{heightFt:5.72,widthScale:.8,reachScale:.94,mass:.83,radius:3},ratings:Et(88)},{name:"Bard",role:"D",isCaptain:!1,num:27,race:"man",overall:88,title:`Defender (6'1" Man \u2022 88 OVR)`,build:{heightFt:6.1,widthScale:.98,reachScale:1.01,mass:1,radius:3.35},ratings:Et(88)},{name:"Bilbo",role:"G",isCaptain:!1,num:31,race:"hobbit",overall:82,title:`Goalie (4'0" Hobbit \u2022 82 OVR)`,build:{heightFt:4,widthScale:.8,reachScale:.76,mass:.74,radius:3.55},ratings:pi(82)}]},cyan:{id:"cyan",name:"TEAM CYAN",players:[{name:"Balin",role:"C",isCaptain:!0,num:8,race:"dwarf",overall:84,model:"./models/balin.glb",title:`Center / Captain (5'0" Dwarf \u2022 84 OVR)`,build:{heightFt:4.95,widthScale:1.24,reachScale:.89,mass:1.22,radius:3.45},ratings:Et(84)},{name:"Tauriel",role:"F",isCaptain:!1,num:21,race:"elf",overall:90,title:`Forward (6'0" Elf \u2022 90 OVR)`,build:{heightFt:5.95,widthScale:.78,reachScale:.96,mass:.82,radius:3.05},ratings:Et(90)},{name:"Gamling",role:"D",isCaptain:!1,num:5,race:"man",overall:85,title:`Defender (6'0" Man \u2022 85 OVR)`,build:{heightFt:6,widthScale:1.02,reachScale:1,mass:1.02,radius:3.35},ratings:Et(85)},{name:"Hama",role:"G",isCaptain:!1,num:32,race:"man",overall:85,title:`Goalie (6'0" Man \u2022 85 OVR)`,build:{heightFt:6,widthScale:1,reachScale:1,mass:1,radius:3.55},ratings:pi(85)}]},purple:{id:"purple",name:"TEAM PURPLE",players:[{name:"Azog",role:"C",isCaptain:!0,num:99,race:"orc",overall:95,model:"./models/azog.glb",title:`Center / Captain (7'4" Giant Pale Orc \u2022 95 OVR)`,build:{heightFt:7.35,widthScale:1.44,reachScale:1.18,mass:1.55,radius:3.85},ratings:Et(95)},{name:"Bolg",role:"F",isCaptain:!1,num:77,race:"orc",overall:92,title:`Forward (6'7" Orc \u2022 92 OVR)`,build:{heightFt:6.62,widthScale:1.24,reachScale:1.07,mass:1.34,radius:3.6},ratings:Et(92)},{name:"Lurtz",role:"D",isCaptain:!1,num:55,race:"orc",overall:91,title:`Defender (6'10" Uruk-hai Commander \u2022 91 OVR)`,build:{heightFt:6.85,widthScale:1.34,reachScale:1.12,mass:1.42,radius:3.7},ratings:Et(91)},{name:"Gothmog",role:"G",isCaptain:!1,num:33,race:"orc",overall:80,title:`Goalie (5'11" Orc \u2022 80 OVR)`,build:{heightFt:5.9,widthScale:1.16,reachScale:.98,mass:1.18,radius:3.6},ratings:pi(80)}]},black:{id:"black",name:"TEAM BLACK",players:[{name:"Kili",role:"C",isCaptain:!0,num:16,race:"dwarf",overall:92,title:`Center / Captain (5'0" Dwarf \u2022 92 OVR)`,build:{heightFt:5,widthScale:1.16,reachScale:.9,mass:1.16,radius:3.4},ratings:Et(92)},{name:"Bofur",role:"F",isCaptain:!1,num:24,race:"dwarf",overall:86,title:`Forward (5'0" Dwarf \u2022 86 OVR)`,build:{heightFt:5,widthScale:1.24,reachScale:.9,mass:1.22,radius:3.45},ratings:Et(86)},{name:"Dwalin",role:"D",isCaptain:!1,num:52,race:"dwarf",overall:93,title:`Defender (5'1" Heavy Dwarf \u2022 93 OVR)`,build:{heightFt:5.1,widthScale:1.35,reachScale:.92,mass:1.35,radius:3.55},ratings:Et(93)},{name:"Fili",role:"G",isCaptain:!1,num:29,race:"dwarf",overall:92,title:`Goalie (5'0" Dwarf \u2022 92 OVR)`,build:{heightFt:5,widthScale:1.18,reachScale:.9,mass:1.18,radius:3.55},ratings:pi(92)}]},white:{id:"white",name:"TEAM WHITE",players:[{name:"Haldir",role:"C",isCaptain:!0,num:10,race:"elf",overall:92,model:"./models/haldir.glb",title:`Center / Captain (6'1" Elf \u2022 92 OVR)`,build:{heightFt:6.12,widthScale:.91,reachScale:1,mass:.95,radius:3.22},ratings:Et(92)},{name:"Arwen",role:"F",isCaptain:!1,num:20,race:"elf",overall:88,model:"./models/arwen.glb",title:`Forward (5'10" Slim Elf \u2022 88 OVR)`,build:{heightFt:5.85,widthScale:.72,reachScale:.95,mass:.76,radius:2.95},ratings:Et(88)},{name:"Elrond",role:"D",isCaptain:!1,num:3,race:"elf",overall:94,title:`Defender (6'3" Elf \u2022 94 OVR)`,build:{heightFt:6.25,widthScale:.84,reachScale:1.02,mass:.9,radius:3.15},ratings:Et(94)},{name:"Celeborn",role:"G",isCaptain:!1,num:34,race:"elf",overall:90,title:`Goalie (6'3" Elf \u2022 90 OVR)`,build:{heightFt:6.25,widthScale:.84,reachScale:1.02,mass:.9,radius:3.55},ratings:pi(90)}]}},j=(i,e,t)=>Math.max(e,Math.min(t,i)),et=(i,e,t)=>i+(e-i)*t;function at(i){return i==="left"||i==="blue"}function rs(i){return at(i)?1:-1}function au(i,e,t,n,s,r){let a=s-t,o=r-n,l=a*a+o*o;if(l<1e-6)return Math.hypot(i-t,e-n);let c=j(((i-t)*a+(e-n)*o)/l,0,1);return Math.hypot(i-(t+c*a),e-(n+c*o))}function Xn(i){return at(i)?H.GOAL_RIGHT_X:H.GOAL_LEFT_X}function ou(i){return at(i)?H.GOAL_LEFT_X:H.GOAL_RIGHT_X}function iu(i,e,t){let n=Xn(t),s=rs(t),r=(n-i)*s;if(r<3.5||r>75)return 0;let a=Math.abs(50-e),o=Math.hypot(r,a);if(o>74)return 0;let l=r/Math.max(o,1),c=Math.pow(l,2.35),u=j(1-(o-11)/48,0,1),h=o<32&&a<14&&l>.78?22:0;return j(Math.round((u*64+20)*c+h),0,100)}function Ff(i,e){let t=Xn(i.team),n=rs(i.team),s=t-i.x,r=50-i.y,a=Math.hypot(s,r);if(!(at(i.team)?i.x<t-3.2:i.x>t+3.2)||a>74)return 0;let l=Math.abs(s)/Math.max(a,1);if(l<.48||Math.abs(r)>25&&a<28)return 8;let c=Math.pow(l,2.15),u=j(1-(a-11)/44,0,1)*58*(.35+.65*c),h=c*28,d=e.filter(A=>A.team!==i.team&&!A.isGoalie&&!(A.knockdownTimer>0)),f=0,m=999,y=0;for(let A of d){let L=au(A.x,A.y,i.x,i.y,t,50);L<4.8&&(f+=(4.8-L)*8.8),m=Math.min(m,Math.hypot(A.x-i.x,A.y-i.y)),(n===1?A.x>i.x-1.5&&A.x<t+2:A.x<i.x+1.5&&A.x>t-2)&&Math.abs(A.y-50)<28&&y++}let _=y===0&&a<44&&l>.68,p=a<31&&Math.abs(r)<15.5&&l>.75,x=_?26:0,b=p?20:a<22&&l>.72?14:0,g=(i.ratings.shooting-75)*.36,S=i.justReceivedTimer>0&&a<48&&l>.68?Math.round(22*c):0,w=a>=27&&a<=58&&l>.72&&m>12.5&&f<4?9:0;return j(Math.round(u+h+x+b+g+S+w-f),0,99)}function kf(i,e){let t=e.filter(p=>p.team===i.team&&!p.isGoalie&&p.id!==i.id&&!(p.knockdownTimer>0)),n=e.filter(p=>p.team!==i.team&&!p.isGoalie&&!(p.knockdownTimer>0)),s=Xn(i.team),r=rs(i.team),a=j(i.ratings.iq/100,0,1),o=999,l=0;for(let p of n)o=Math.min(o,Math.hypot(p.x-i.x,p.y-i.y)),(r===1?p.x>i.x-1.5&&p.x<s+2:p.x<i.x+1.5&&p.x>s-2)&&Math.abs(p.y-50)<28&&l++;let c=o<10.5,u=Math.hypot(s-i.x,50-i.y),h=Math.hypot(i.vx,i.vy),d=i.vx*r,f=iu(i.x,i.y,i.team),m=at(i.team)?i.x>=128:i.x<=72,y=l===0&&u<52,_=t.map(p=>{let x=Math.hypot(p.x-i.x,p.y-i.y);if(x<15||x>128)return{target:p,score:5,blocked:!1};let b=j(p.x+p.vx*.3,16,184),g=j(p.y+p.vy*.3,10,90),S=999,w=999;for(let fe of n){let Ie=au(fe.x,fe.y,i.x,i.y,b,g);S=Math.min(S,Ie),w=Math.min(w,Math.hypot(fe.x-b,fe.y-g))}let A=S<7.8?(7.8-S)*et(5.5,14.5,a):0,L=w<9.5?(9.5-w)*4.2:0,v=w>11.5?j((w-11.5)*1.35,0,18):0,M=Math.hypot(p.vx,p.vy),P=p.vx*r,U=(b-i.x)*r,N=iu(b,g,i.team),D=0;if(m){let fe=N-f,Ie=o<8.2&&w>14&&N>=28;N>=48&&fe>=6&&w>10.5?D+=j(14+fe*.45,14,28):f>=52&&fe<-4&&!Ie?D-=38:N<28&&!Ie?D-=24:Ie?D+=13:D+=j(fe*.45,-14,14)}else{let fe=P>d+5.5&&P>15&&U>-13,Ie=c&&w>13.5;U>=7?(D+=j(U*.7,7,26),P>12&&(D+=6)):fe?D+=18:Ie?D+=12:D-=32}let I=i.lastFromId===p.id&&i.lastFromTimer>0?40:0,F=h<10&&M<10?24:0,$=i.holdTimer<.38&&!c?9:0,G=y?45:0,ae=(i.ratings.passing-75)*.28,ce=53+D+v+ae-A-L-I-F-$-G;return{target:p,leadX:b,leadY:g,score:j(Math.round(ce),0,96),blocked:S<5.6}});return _.sort((p,x)=>x.score-p.score),_}function su(i,e,t,n=!1){let s=Xn(i.team),r=e.players.find(g=>g.team!==i.team&&g.isGoalie),a=r?r.y:50,o=a-H.GOAL_Y_MIN,l=H.GOAL_Y_MAX-a,c=o>l?H.GOAL_Y_MIN+2:H.GOAL_Y_MAX-2,u=j(i.ratings.shooting/100,.25,1),h=n?1.12:1,d=et(11.5,1.35,u)*h;c+=(Math.random()-.5)*2*d;let f=s-i.x,m=c-i.y,y=Math.atan2(m,f),_=n?146*u:112*u,p=e.puck;p.owner=null,p.x=i.x+Math.cos(y)*(i.r+H.PUCK_R+.85),p.y=i.y+Math.sin(y)*(i.r+H.PUCK_R+.85),p.vx=Math.cos(y)*_,p.vy=Math.sin(y)*_,p.isShot=!0,p.isSlapshot=!!n,p.shotTeam=i.team,p.sogCountedForShot=!1,p.beatGoalieId=null,p.lastTouchTeam=i.team,p.passTargetId=null,p.lastPasserId=i.id,p.lastShooterId=i.id,Ni(p,i),i.facing=y,i.slapWindupTimer=0,i.slapFollowTimer=n?.42:.24,i.pickupCooldown=.45;let x=Math.round(_*.72);i.aiTag=n?"SLAPSHOT!":"SHOOT!",i.aiDetail=n?`Unleashes ${x} mph slapshot!`:`Fires shot (${x} mph)`,e.sfx&&e.sfx.shot(_,!!n);let b=Math.round(Math.hypot(f,m));if(n)t(`BOOM! ${i.name} winds up and blasts a ${x} mph slapshot from ${b} ft!`,i.team,!0);else{let g=i.justReceivedTimer>0?"one-timer":"wrist shot";t(`${i.name} fires a ${g} (${x} mph) from ${b} ft!`,i.team)}}function Bf(i,e,t,n){let s=e.target,r=Math.hypot(s.x-i.x,s.y-i.y),a=j(i.ratings.passing/100,.25,1),o=98*a,l=r/o,c=j(s.x+s.vx*l*.65,14,186),u=j(s.y+s.vy*l*.65,9,91),h=Math.atan2(u-i.y,c-i.x),d=et(.15,.008,a);h+=(Math.random()-.5)*2*d;let f=t.puck;f.owner=null,f.x=i.x+Math.cos(h)*(i.r+H.PUCK_R+.85),f.y=i.y+Math.sin(h)*(i.r+H.PUCK_R+.85),f.vx=Math.cos(h)*o,f.vy=Math.sin(h)*o,f.isShot=!1,f.isSlapshot=!1,f.sogCountedForShot=!1,f.beatGoalieId=null,f.lastTouchTeam=i.team,f.passTargetId=s.id,f.lastPasserId=i.id,Ni(f,i),i.facing=h,i.slapWindupTimer=0,i.pickupCooldown=.42,i.aiTag=`PASS -> ${s.name}`,i.aiDetail=`Tape-to-tape pass toward ${s.name}`,s.aiTag="RECEIVE",s.aiDetail=`Receiving pass from ${i.name}`,t.stats.passes[i.team]++,t.sfx&&t.sfx.pass(o)}function Xr(i,e,t,n,s,r=15,a=26){let o=i,l=e;for(let c of s){let u=o-c.x,h=l-c.y,d=Math.hypot(u,h);if(d<r&&d>.1){let f=(r-d)*.65;o+=u/d*f,l+=h/d*f}}for(let c of n){if(c.id===t.id)continue;let u=(c.x+c.targetX)*.5,h=(c.y+c.targetY)*.5,d=o-u,f=l-h,m=Math.hypot(d,f);if(m<a&&m>.1){let y=(a-m)*.7;o+=d/m*y,l+=f/m*y}}return{x:j(o,19,181),y:j(l,11,89)}}function Hf(i,e){let t=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],n=t[0],s=1/0;for(let r of t){let a=0;for(let o=0;o<3;o++){let l=i[o],c=e[r[o]];l&&c&&(a+=Math.hypot(l.x-c.x,l.y-c.y))}a<s&&(s=a,n=r)}return i.map((r,a)=>({defender:r,attacker:e[n[a]]||e[0]}))}function Gf(i,e,t){let n=e.puck,s=ou(i.team),r=Math.atan2(n.y-50,n.x-s),a=Math.PI*.44,o=r;if(at(i.team))o=j(r,-a,a);else{let u=Math.atan2(n.y-50,s-n.x);u=j(u,-a,a),o=Math.PI-u}let l=j((i.ratings.positioning||80)/100,.25,1),c=et(2.8,5.6,l);i.targetX=s+Math.cos(o)*c,i.targetY=j(50+Math.sin(o)*(c*1.15),H.GOAL_Y_MIN+1.8,H.GOAL_Y_MAX-1.8),i.facing=Math.atan2(n.y-i.y,n.x-i.x),n.owner===i?((!i.saveTimer||i.saveTimer<=0)&&(i.aiTag="COVER PUCK"),i.aiDetail=`${i.name} holding onto puck for whistle`,i.holdTimer>=.68&&t(i)):(!i.saveTimer||i.saveTimer<=0)&&(i.aiTag="TRACKING",i.aiDetail="Square to puck at top of crease")}function lu(i,e,t,n){let s=i.puck,r=s.owner;for(let o of i.players.filter(l=>l.isGoalie))Gf(o,i,n);if(r&&r.isGoalie){for(let o of i.players.filter(l=>!l.isGoalie))o.knockdownTimer>0||(o.targetX=o.x+o.vx*.1,o.targetY=o.y+o.vy*.1,o.aiTag="HOLD UP",o.aiDetail="Goalie covering puck for whistle",o.debugScores={shoot:0,pass:0,carry:0,passOptions:[]});return}let a=Array.from(new Set(i.players.map(o=>o.team)));for(let o of a){let l=i.players.filter(m=>m.team===o&&!m.isGoalie),c=i.players.filter(m=>m.team!==o&&!m.isGoalie),u=c.filter(m=>!(m.knockdownTimer>0)),h=rs(o),d=Xn(o),f=ou(o);for(let m of l)m.routeTimer=(m.routeTimer||0)-e,m.routeTimer<=0&&(m.routeTimer=2.4+Math.random()*1.9,m.routeBiasX=(Math.random()-.5)*14,m.routeBiasY=(Math.random()-.5)*14,m.driveStyle=Math.random());if(r&&r.team===o&&!r.isGoalie){let m=l.filter(U=>U.id!==r.id),y=m.find(U=>U.role==="D")||m[1],_=m.find(U=>U.id!==(y&&y.id))||m[0],p=at(o)?r.x>=126:r.x<=74;if(_&&!(_.knockdownTimer>0)){let U=r.y<50,N,D;p?(D=j((U?61:39)+(_.routeBiasY||0)*.45,32,68),N=j(d-h*(22+Math.abs(_.routeBiasX||0)*.7),28,172),_.aiTag="SLOT CUT",_.aiDetail="Cutting into prime weak-side slot for one-timer"):(D=j((U?68:32)+(_.routeBiasY||0)*.6,18,82),N=j(r.x+h*(26+(_.routeBiasX||0)*.5),30,170),_.aiTag="STREAK AHEAD",_.aiDetail="Sprinting up-ice as down-ice breakout target");let I=Xr(N,D,_,l,u,13,22);_.targetX=I.x,_.targetY=I.y,_.debugScores={shoot:0,pass:0,carry:0,passOptions:[]}}if(y&&!(y.knockdownTimer>0)){let U=j(50+(r.y<50?11:-11)+(y.routeBiasY||0)*.6,26,74),N=p?j(d-h*(42+(y.routeBiasX||0)*.5),36,164):j(r.x+h*(14+(y.routeBiasX||0)*.6),30,170),D=Xr(N,U,y,l,u,13,24);y.targetX=D.x,y.targetY=D.y,y.aiTag=p?"HIGH SLOT":"SUPPORT RUSH",y.aiDetail=p?"Shifting high for open slapshot lane":"Joining rush with speed",y.debugScores={shoot:0,pass:0,carry:0,passOptions:[]}}if(r.slapWindupTimer>0){r.slapWindupTimer-=e;let U=Math.atan2(50-r.y,d-r.x);r.facing=U,r.targetX=r.x+Math.cos(U)*8,r.targetY=r.y+Math.sin(U)*8,r.aiTag="WINDUP!",r.aiDetail="Stick raised high \u2014 loading up slapshot!",r.slapWindupTimer<=0&&su(r,i,t,!0);continue}let x=Ff(r,i.players),b=kf(r,i.players),g=b[0]||{score:0,target:null},S=999,w=0;for(let U of u)S=Math.min(S,Math.hypot(U.x-r.x,U.y-r.y)),(h===1?U.x>r.x-1.5&&U.x<d+2:U.x<r.x+1.5&&U.x>d-2)&&Math.abs(U.y-50)<28&&w++;let A=Math.hypot(d-r.x,50-r.y),L=w===0&&A<62,v=Math.abs(r.y-50)>22&&A<30,M=L?0:Math.round(j((r.holdTimer-1.05)*11,0,16)),P=j(Math.round((L?66:v?60:53)+(S>15?11:-(15-S)*1.6)+(A>58?8:-2)-M),18,82);if(r.debugScores={shoot:x,pass:g.score,carry:P,passOptions:b},L||v)r.targetX=d-h*16,r.targetY=j(et(r.y,50,.78),39,61);else{let U=r.driveStyle??.5,N;U<.36?N=j(50+(r.routeBiasY||0)*.7,36,64):A>48?N=j((r.y<50?29:71)+(r.routeBiasY||0)*.4,20,80):N=j((r.y<50?40:60)+(r.routeBiasY||0)*.35,34,66);let D=d-h*(19+Math.abs(r.routeBiasX||0)*.4),I=Xr(D,N,r,l,u,16,23);r.targetX=I.x,r.targetY=I.y}if(r.thinkTimer-=e,r.thinkTimer<=0&&r.holdTimer>.16){let U=j(r.ratings.iq/100,.25,1);r.thinkTimer=et(.55,.16,U)*(.85+Math.random()*.3);let N=(Math.random()-.5)*8,D=(Math.random()-.5)*8,I=x+N,F=g.score+D,$=Math.abs(d-r.x)/Math.max(A,1);if(A<30&&$>.72&&x>=56||L&&A<30&&x>=58||I>=F&&I>=P&&x>=52)if(!L&&A>=23&&S>8.5&&!(r.justReceivedTimer>0&&A<30)){let ce=j(r.ratings.shooting/100,.25,1),fe=et(.62,.32,ce);r.slapWindupTimer=fe,r.slapWindupTotal=fe,r.aiTag="WINDUP!",r.aiDetail="Loading up heavy slapshot!"}else su(r,i,t,!1);else g.target&&!g.blocked&&!L&&F>=P&&g.score>=54&&(r.holdTimer>=.45||S<9.5)?Bf(r,g,i,t):(r.aiTag=L?"BREAKAWAY!":"CARRY",r.aiDetail=L?"Driving straight in on goal!":`Skating into scoring lane (Carry ${P})`)}}else if(r&&r.team!==o){let m=Hf(l,c);for(let{defender:y,attacker:_}of m)if(!(y.knockdownTimer>0))if(y.debugScores={shoot:0,pass:0,carry:0,passOptions:[]},_.id===r.id){let p=Math.hypot(r.x-y.x,r.y-y.y),x=Math.atan2(50-r.y,f-r.x),b=at(o)?y.x<r.x-2:y.x>r.x+2,g=Math.hypot(r.vx,r.vy);b&&p<17&&g>20&&(y.hitCooldown||0)<=0&&y.ratings.defense>=78?(y.targetX=r.x+r.vx*.12,y.targetY=r.y+r.vy*.12,y.aiTag="LINE UP HIT",y.aiDetail=`Stepping up to check ${r.name}`):(y.targetX=r.x+Math.cos(x)*4.6,y.targetY=r.y+Math.sin(x)*4.6,y.aiTag="PRESSURE",y.aiDetail=`Angling puck carrier ${r.name}`)}else{let p=f+h*16,x=et(p,_.x,.72),b=et(50,_.y,.78),g=Xr(x,b,y,l,[],0,20);y.targetX=g.x,y.targetY=g.y,y.aiTag=`MARK ${_.name}`,y.aiDetail=`Covering ${_.name} goal-side`}}else{let m=j(s.x+s.vx*.28,10,190),y=j(s.y+s.vy*.28,10,90),_=l.find(g=>g.id===s.passTargetId);_||(_=[...l].sort((g,S)=>Math.hypot(g.x-m,g.y-y)-Math.hypot(S.x-m,S.y-y))[0]);let p=l.filter(g=>g.id!==_.id),x=p.find(g=>g.role==="D")||p[0],b=p.find(g=>g.id!==(x&&x.id))||p[1];if(_.targetX=m,_.targetY=y,_.aiTag=s.passTargetId===_.id?"RECEIVE":"CHASE",_.aiDetail="Skating to win loose puck",_.debugScores={shoot:0,pass:0,carry:0,passOptions:[]},b){let g=y<50?76:24;b.targetX=j(m+h*14,28,172),b.targetY=g,b.aiTag="OUTLET",b.aiDetail="Spreading wide as pass outlet",b.debugScores={shoot:0,pass:0,carry:0,passOptions:[]}}x&&(x.targetX=j(m-h*36,22,178),x.targetY=j(et(50,y,.35),26,74),x.aiTag="SAFETY",x.aiDetail="Holding defensive side",x.debugScores={shoot:0,pass:0,carry:0,passOptions:[]})}}}function zt(i){return i.gameStats||(i.gameStats={goals:0,assists:0,primaryAssists:0,secondaryAssists:0,points:0,shots:0,hits:0,takeaways:0,turnovers:0,saves:0,shotsAgainst:0,goalsAgainst:0}),i.gameStats}function Bo(i,e){let t=e.puck,n=t.lastPasserId,s=t.passTargetId===i.id,r=Math.hypot(t.vx,t.vy);t.owner=i,t.vx=i.vx,t.vy=i.vy,t.isShot=!1,t.isSlapshot=!1,t.sogCountedForShot=!1,t.beatGoalieId=null,t.passTargetId=null,t.lastTouchTeam=i.team,Ni(t,i),i.holdTimer=0,i.slapWindupTimer=0;let a=j((i.ratings.iq||80)/100,.25,1);i.thinkTimer=et(.36,.11,a),s&&n&&n!==i.id?(i.justReceivedTimer=.65,i.lastFromId=n,i.lastFromTimer=2.6,!i.isGoalie&&e.sfx&&e.sfx.passReceive(r)):i.justReceivedTimer=0}function Ho(i,e=.5,t=null){let n=t||i.r,s=j(i.x,H.CORNER_R,H.W-H.CORNER_R),r=j(i.y,H.CORNER_R,H.H-H.CORNER_R),a=i.x-s,o=i.y-r,l=Math.hypot(a,o),c=H.CORNER_R-n;if(l>c&&l>1e-5){let u=a/l,h=o/l;i.x=s+u*c,i.y=r+h*c;let d=i.vx*u+i.vy*h;d>0&&(i.vx-=(1+e)*d*u,i.vy-=(1+e)*d*h)}}function cu(i){let e=[{x1:9,x2:H.GOAL_LEFT_X+.2,y1:H.GOAL_Y_MIN-.3,y2:H.GOAL_Y_MAX+.3},{x1:H.GOAL_RIGHT_X-.2,x2:191,y1:H.GOAL_Y_MIN-.3,y2:H.GOAL_Y_MAX+.3}];for(let t of e){let n=j(i.x,t.x1,t.x2),s=j(i.y,t.y1,t.y2),r=i.x-n,a=i.y-s,o=Math.hypot(r,a);o<i.r&&o>1e-4?(i.x=n+r/o*i.r,i.y=s+a/o*i.r):o<=1e-4&&(i.x=at(i.team)?t.x2+i.r:t.x1-i.r)}}function zf(i,e,t,n,s=null){let r=[{x:H.GOAL_LEFT_X,y:H.GOAL_Y_MIN},{x:H.GOAL_LEFT_X,y:H.GOAL_Y_MAX},{x:H.GOAL_RIGHT_X,y:H.GOAL_Y_MIN},{x:H.GOAL_RIGHT_X,y:H.GOAL_Y_MAX}];for(let o of r){let l=i.x-o.x,c=i.y-o.y,u=Math.hypot(l,c),h=H.PUCK_R+.65;if(u<h&&u>1e-4){let d=l/u,f=c/u;i.x=o.x+d*h,i.y=o.y+f*h;let m=i.vx*d+i.vy*f;if(m<0){let y=Math.hypot(i.vx,i.vy);y>28&&s&&s.postHit(y),y>65&&i.isShot&&(n("PING! Shot rings off the iron! (No SOG)",i.shotTeam),i.isShot=!1),i.vx-=1.75*m*d,i.vy-=1.75*m*f}}}let a=[{x1:9.2,x2:H.GOAL_LEFT_X,y1:H.GOAL_Y_MIN,y2:H.GOAL_Y_MAX,openFrontX:H.GOAL_LEFT_X},{x1:H.GOAL_RIGHT_X,x2:190.8,y1:H.GOAL_Y_MIN,y2:H.GOAL_Y_MAX,openFrontX:H.GOAL_RIGHT_X}];for(let o of a)i.x+H.PUCK_R>o.x1&&i.x-H.PUCK_R<o.x2&&i.y+H.PUCK_R>o.y1&&i.y-H.PUCK_R<o.y2&&(t<=o.y1?(i.y=o.y1-H.PUCK_R,i.vy=-Math.abs(i.vy)*.45):t>=o.y2?(i.y=o.y2+H.PUCK_R,i.vy=Math.abs(i.vy)*.45):o.openFrontX===H.GOAL_LEFT_X&&e<=o.x1?(i.x=o.x1-H.PUCK_R,i.vx=-Math.abs(i.vx)*.45):o.openFrontX===H.GOAL_RIGHT_X&&e>=o.x2&&(i.x=o.x2+H.PUCK_R,i.vx=Math.abs(i.vx)*.45))}function $r(i,e,t){let{onLog:n,onGoal:s,setupFaceoff:r,onPeriodEnd:a,onIntermissionEnd:o,onGoalCelebrationEnd:l}=t,c=(i.players.find(g=>at(g.team))||{team:"left"}).team,u=(i.players.find(g=>!at(g.team))||{team:"right"}).team;if(i.phase==="final")return;if(i.phase==="intermission"){i.phaseTimer-=e;for(let g of i.players)g.vx*=.88,g.vy*=.88,g.x+=g.vx*e,g.y+=g.vy*e;i.phaseTimer<=0&&(o?o():r(kt.center));return}let h=g=>{let S=i.puck.y<=50,w=at(g.team)?S?kt.leftTop:kt.leftBot:S?kt.rightTop:kt.rightBot;i.nextFaceoffDot=w,i.phase="whistle",i.phaseTimer=.85,n(`Whistle! ${g.name} holds onto the puck \u2014 faceoff at ${w.name}.`,g.team)};if(i.phase==="whistle"){i.phaseTimer-=e;for(let g of i.players)g.vx*=.88,g.vy*=.88,g.x+=g.vx*e,g.y+=g.vy*e;i.phaseTimer<=0&&r(i.nextFaceoffDot||kt.center);return}if(i.phase==="faceoff"){if(i.phaseTimer-=e,i.phaseTimer<=0){i.phase="play";let g=i.players.find(N=>at(N.team)&&N.role==="C"),S=i.players.find(N=>!at(N.team)&&N.role==="C"),w=(g.ratings.iq+g.ratings.defense)*.75+Math.random()*115,A=(S.ratings.iq+S.ratings.defense)*.75+Math.random()*115,L=w>=A?c:u,v=at(L)?g:S,M=i.nextFaceoffDot&&i.nextFaceoffDot.name||"Center Ice",P=rs(L);i.sfx&&i.sfx.stickTap();let U=Math.random();if(U<.36){let N=i.players.find(F=>F.team===L&&F.role==="D"),D=Math.atan2(N.y-i.puck.y,N.x-i.puck.x)+(Math.random()-.5)*.16,I=50+Math.random()*14;i.puck.vx=Math.cos(D)*I,i.puck.vy=Math.sin(D)*I,i.puck.lastTouchTeam=L,i.puck.passTargetId=N.id,i.puck.lastPasserId=v.id,Ni(i.puck,v),g.pickupCooldown=.38,S.pickupCooldown=.38,n(`${v.name} wins the draw cleanly back to ${N.name} (${M})!`,L)}else if(U<.72){let N=i.players.find(F=>F.team===L&&F.role==="F"),D=Math.atan2(N.y-i.puck.y,N.x-i.puck.x)+(Math.random()-.5)*.18,I=48+Math.random()*16;i.puck.vx=Math.cos(D)*I,i.puck.vy=Math.sin(D)*I,i.puck.lastTouchTeam=L,i.puck.passTargetId=N.id,i.puck.lastPasserId=v.id,Ni(i.puck,v),g.pickupCooldown=.38,S.pickupCooldown=.38,n(`${v.name} snaps the faceoff over to ${N.name} on the wing!`,L)}else if(U<.88){let D=(Math.random()<.5?1:-1)*Math.PI*.5+(Math.random()-.5)*1.1,I=24+Math.random()*20;i.puck.vx=Math.cos(D)*I,i.puck.vy=Math.sin(D)*I,i.puck.lastTouchTeam=null,i.puck.passTargetId=null,i.puck.assistTeam=null,i.puck.assistChain=[],g.pickupCooldown=.48,S.pickupCooldown=.48,n(`Tie-up on the draw at ${M} \u2014 loose puck scrambles free!`,null)}else{let N=(P===1?0:Math.PI)+(Math.random()-.5)*.75,D=30+Math.random()*14;i.puck.vx=Math.cos(N)*D,i.puck.vy=Math.sin(N)*D,i.puck.lastTouchTeam=L,i.puck.passTargetId=v.id,i.puck.lastPasserId=v.id,Ni(i.puck,v),g.pickupCooldown=at(L)?.2:.52,S.pickupCooldown=at(L)?.52:.2,n(`${v.name} chips the faceoff forward past his man and bursts after it!`,L)}for(let N of i.players)N.routeTimer=0}return}if(i.phase==="goal"){i.phaseTimer-=e,i.puck.vx*=.9,i.puck.vy*=.9,i.phaseTimer<=0&&(i.pendingFinalAfterGoal?(i.pendingFinalAfterGoal=!1,l?l():i.phase="final"):r(kt.center));return}let d=i.clockRate||1;if(i.clock=Math.max(0,i.clock-e*d),i.clock<=0){a?a():(i.clock=300,n("New 5:00 3-on-3 period begins!",null,!0),r(kt.center));return}for(let g of i.players)g.pickupCooldown>0&&(g.pickupCooldown=Math.max(0,g.pickupCooldown-e)),g.checkCooldown>0&&(g.checkCooldown=Math.max(0,g.checkCooldown-e)),g.hitCooldown>0&&(g.hitCooldown=Math.max(0,g.hitCooldown-e)),g.hitAnimTimer>0&&(g.hitAnimTimer=Math.max(0,g.hitAnimTimer-e)),g.slapFollowTimer>0&&(g.slapFollowTimer=Math.max(0,g.slapFollowTimer-e)),g.saveTimer>0&&(g.saveTimer=Math.max(0,g.saveTimer-e),g.saveTimer<=0&&(g.saveType=null)),g.knockdownTimer>0&&(g.knockdownTimer=Math.max(0,g.knockdownTimer-e),g.knockdownTimer<=0&&(g.aiTag="RECOVER",g.aiDetail="Back up on skates")),g.justReceivedTimer>0&&(g.justReceivedTimer=Math.max(0,g.justReceivedTimer-e)),g.lastFromTimer>0&&(g.lastFromTimer=Math.max(0,g.lastFromTimer-e)),i.puck.owner===g?g.holdTimer+=e:(g.holdTimer=0,g.slapWindupTimer=0);if(lu(i,e,n,h),i.phase==="whistle")return;for(let g of i.players){if(g.knockdownTimer>0){let M=Math.pow(.18,e);g.vx*=M,g.vy*=M,g.x+=g.vx*e,g.y+=g.vy*e,Ho(g,.35),cu(g);continue}let S=g.targetX,w=g.targetY;g.isGoalie||(g.x<H.GOAL_LEFT_X+1&&S>H.GOAL_LEFT_X+2&&Math.abs(g.y-50)<10.5?(w=g.y<50?35:65,S=g.x+2):g.x>H.GOAL_RIGHT_X-1&&S<H.GOAL_RIGHT_X-2&&Math.abs(g.y-50)<10.5&&(w=g.y<50?35:65,S=g.x-2));let A=S-g.x,L=w-g.y,v=Math.hypot(A,L);if(g.isGoalie){let M=Math.hypot(i.puck.x-g.x,i.puck.y-g.y),P=i.puck.isShot&&i.puck.shotTeam!==g.team&&M<28,U=g.saveTimer>0&&g.saveType==="butterfly"||P,N=g.saveTimer>.22&&(g.saveType==="sprawl"||g.saveType==="stack"||g.saveType==="windmill"),D=N?.24:U?.52:1,I=N?.35:U?.62:1,$=34*j((g.ratings.reflexes||80)/100,.25,1)*D,G=Math.min($,v*9),ae=v>.05?A/v*G:0,ce=v>.05?L/v*G:0;g.vx=et(g.vx,ae,j(e*12*I,0,1)),g.vy=et(g.vy,ce,j(e*12*I,0,1))}else{let M=g.slapWindupTimer>0?.78:i.puck.owner===g?.96:1,P=j(g.ratings.skating/100,.25,1),U=42*P*M,N=6.8*P,D=v<5.5?v/5.5:1,I=v>.1?A/v*U*D:0,F=v>.1?L/v*U*D:0;if(g.vx=et(g.vx,I,j(e*N,0,1)),g.vy=et(g.vy,F,j(e*N,0,1)),g.slapWindupTimer<=0&&Math.hypot(g.vx,g.vy)>2.2){let G=Math.atan2(g.vy,g.vx)-g.facing;for(;G>Math.PI;)G-=Math.PI*2;for(;G<-Math.PI;)G+=Math.PI*2;g.facing+=G*j(e*10,0,1)}}g.x+=g.vx*e,g.y+=g.vy*e,Ho(g,.25),cu(g)}let f=i.puck.owner;if(f&&!f.isGoalie&&!(f.knockdownTimer>0)){let g=i.players.filter(S=>S.team!==f.team&&!S.isGoalie&&!(S.knockdownTimer>0));for(let S of g){let w=f.x-S.x,A=f.y-S.y,L=Math.hypot(w,A);if(L<=f.r+S.r+.45&&L>.01&&(S.hitCooldown||0)<=0){let P=w/L,U=A/L,N=Math.hypot(S.vx,S.vy),D=N>1?(S.vx*P+S.vy*U)/N:0,I=(S.vx-f.vx)*P+(S.vy-f.vy)*U;if(N>=26&&D>=.92&&I>=36){S.hitCooldown=16,S.hitAnimTimer=.45;let F=S.build&&S.build.mass||1,$=f.build&&f.build.mass||1,G=(F-$)*.14,ae=j((I-35)/26,0,1)*j((D-.91)/.09,0,1),ce=f.ratings.skating*.55+f.ratings.iq*.45,fe=(S.ratings.defense-ce)*.004,Ie=f.slapWindupTimer>0?.15:0,Qe=j(.08+ae*.24+fe+G+Ie,.03,.38);if(D>=.94&&I>=38&&Math.random()<Qe){f.knockdownTimer=1.35,f.pickupCooldown=1.5,f.slapWindupTimer=0,f.vx=P*29+S.vx*.35,f.vy=U*29+S.vy*.35,f.aiTag="FLATTENED!",f.aiDetail=`Checked hard onto the ice by ${S.name}!`,S.vx*=.35,S.vy*=.35,S.aiTag="BIG HIT!",S.aiDetail=`Delivered clean body check on ${f.name}!`,i.stats.steals[S.team]++,i.stats.hits&&i.stats.hits[S.team]++,zt(S).hits++,zt(S).takeaways++,zt(f).turnovers++,i.puck.owner=null;let ee=Math.atan2(U,P)+(Math.random()-.5)*1.45;i.puck.vx=Math.cos(ee)*40,i.puck.vy=Math.sin(ee)*40,i.puck.isShot=!1,i.puck.isSlapshot=!1,i.puck.passTargetId=null;let ue=f.y<14||f.y>86||f.x<18||f.x>182;i.sfx&&i.sfx.bodyCheck(I,ue);let k=ue?`CRUNCH! ${S.name} rattles the boards with a huge check on ${f.name}!`:`BOOM! ${S.name} levels ${f.name} with a clean open-ice body check!`;n(k,S.team,!0),f=null;break}else i.sfx&&i.sfx.bump(),f.vx+=P*5.5,f.vy+=U*5.5,S.vx*=.58,S.vy*=.58,S.checkCooldown=1.2}}if(!f)break;let M=5.85+2.2*j(S.ratings.defense/100,.25,1);if(L<M&&S.checkCooldown<=0){S.checkCooldown=1.35;let P=Math.atan2(S.y-f.y,S.x-f.x),N=Math.abs(Math.atan2(Math.sin(P-f.facing),Math.cos(P-f.facing)))>Math.PI*.58?.42:1,D=f.slapWindupTimer>0?1.35:1,I=(f.ratings.skating+f.ratings.iq)*.5,F=j(.16+(S.ratings.defense-I)*.006,.04,.42)*N*D;if(Math.random()<F){let $=f.slapWindupTimer>0;if(f.pickupCooldown=.72,f.slapWindupTimer=0,i.stats.steals[S.team]++,zt(S).takeaways++,zt(f).turnovers++,i.sfx&&i.sfx.stickTap(),Math.random()<.65)Bo(S,i),S.aiTag="STEAL!",S.aiDetail=`Stripped puck from ${f.name}!`,n($?`${S.name} strips ${f.name} mid-slapshot windup!`:`${S.name} poke-checks the puck away from ${f.name}!`,S.team);else{i.puck.owner=null;let G=Math.atan2(f.y-S.y,f.x-S.x)+(Math.random()-.5)*1.3;i.puck.vx=Math.cos(G)*34,i.puck.vy=Math.sin(G)*34,i.puck.isShot=!1,i.puck.isSlapshot=!1,i.puck.passTargetId=null,n(`${S.name} knocks the puck loose from ${f.name}!`,S.team)}f=null;break}}}}for(let g=0;g<i.players.length;g++)for(let S=g+1;S<i.players.length;S++){let w=i.players[g],A=i.players[S],L=A.x-w.x,v=A.y-w.y,M=Math.hypot(L,v),P=w.r+A.r;if(M<P&&M>.001){let U=(P-M)*.5,N=L/M,D=v/M;w.isGoalie||(w.x-=N*U,w.y-=D*U),A.isGoalie||(A.x+=N*U,A.y+=D*U)}}let m=i.puck;if(m.owner){let g=m.owner,S=g.build&&g.build.reachScale||1,w=g.isGoalie?g.r*.48:4.65*S;m.x=j(g.x+Math.cos(g.facing)*w,H.PUCK_R+.5,H.W-H.PUCK_R-.5),m.y=j(g.y+Math.sin(g.facing)*w,H.PUCK_R+.5,H.H-H.PUCK_R-.5),m.vx=g.vx,m.vy=g.vy;let A=Math.hypot(g.vx,g.vy);m.trail.push({x:m.x,y:m.y,speed:A,isShot:!1,isSlapshot:!1}),m.trail.length>10&&m.trail.shift();return}let y=g=>{let S=m.lastShooterId&&i.players.find(A=>A.id===m.lastShooterId&&A.team===g);if(S)return S;let w=m.lastPasserId&&i.players.find(A=>A.id===m.lastPasserId&&A.team===g);if(w)return w;if(Array.isArray(m.assistChain)&&m.assistTeam===g&&m.assistChain.length>0){let A=m.assistChain[m.assistChain.length-1],L=i.players.find(v=>v.id===A&&v.team===g);if(L)return L}return i.players.find(A=>!A.isGoalie&&A.team===g)||null},_=g=>{let S=i.players.find(w=>w.isGoalie&&w.team!==g);if(m.sogCountedForShot){if(S){let w=zt(S);w.saves>0&&w.saves--,w.goalsAgainst++}}else{i.stats.sog[g]++,i.currentPeriodShots&&i.currentPeriodShots[g]++;let w=y(g);if(w&&zt(w).shots++,S){let A=zt(S);A.shotsAgainst++,A.goalsAgainst++}m.sogCountedForShot=!0}},p=4,x=e/p;for(let g=0;g<p;g++){let S=m.x,w=m.y;m.x+=m.vx*x,m.y+=m.vy*x;let A=Math.pow(.58,x);if(m.vx*=A,m.vy*=A,S>=H.GOAL_LEFT_X-.4&&m.x<H.GOAL_LEFT_X&&m.y>H.GOAL_Y_MIN+.45&&m.y<H.GOAL_Y_MAX-.45){_(u),s(u);return}if(S<=H.GOAL_RIGHT_X+.4&&m.x>H.GOAL_RIGHT_X&&m.y>H.GOAL_Y_MIN+.45&&m.y<H.GOAL_Y_MAX-.45){_(c),s(c);return}zf(m,S,w,n,i.sfx),Ho(m,.76,H.PUCK_R);let L=Math.hypot(m.vx,m.vy);for(let v of i.players)if(!(v.pickupCooldown>0||v.knockdownTimer>0))if(v.isGoalie){if(m.beatGoalieId===v.id)continue;let M=j((v.ratings.reflexes||80)/100,.25,1),P=1.95*M,U=m.isShot?.32:.15,N=v.r+H.PUCK_R+.85+P+U,D=Math.hypot(m.x-v.x,m.y-v.y);if(D<N){let I=D<v.r*.92,F=m.isSlapshot?.07:0,$=(I?j(.84+.14*M,.7,.98):j(.54+.38*M-Math.max(0,L-85)*.0045,.24,.93))-F;if(Math.random()>=$){m.beatGoalieId=v.id;continue}let G=at(v.team)?u:c;if(m.isShot&&m.shotTeam===G&&!m.sogCountedForShot||m.lastTouchTeam===G&&L>36&&!m.sogCountedForShot){i.stats.sog[G]++,i.currentPeriodShots&&i.currentPeriodShots[G]++;let Y=y(G);Y&&zt(Y).shots++;let de=zt(v);de.shotsAgainst++,de.saves++,m.sogCountedForShot=!0}let ae=j((v.ratings.reboundCtrl||80)/100,.25,1),ce=L<68?j(.94*ae+.04,.4,.9):j(.82*ae,.2,.8),fe=m.isSlapshot?ce*.72:ce,Ie=!!m.isSlapshot;v.saveSide=m.y>=v.y?1:-1;let Qe=m.vx/Math.max(L,1),ee=m.vy/Math.max(L,1),ue=Math.abs((v.x-m.x)*ee-(v.y-m.y)*Qe),k=Math.hypot(v.vx,v.vy),B=L>82&&(k>6.5&&ue>1.85||D>N-.42);if(Math.random()<fe){Bo(v,i);let Y=Math.random();B&&Y<.18?Math.random()<.48?(v.saveType="windmill",v.saveTimer=1.02,v.aiTag="WINDMILL SAVE!",n(`HIGHLIGHT REEL! ${v.name} drops into the full splits and flashes a dramatic windmill glove save!`,v.team,!0)):(v.saveType="sprawl",v.saveTimer=1,v.aiTag="DIVING SAVE!",n(`DESPERATION SAVE! ${v.name} dives full-stretch across the crease to smother it!`,v.team,!0)):Y<.78?(v.saveType="butterfly",v.saveTimer=.95,v.aiTag="BUTTERFLY!",L>44&&n(`Butterfly SAVE by ${v.name} \u2014 flares both pads horizontal to seal the ice!`,v.team)):(v.saveType="glove",v.saveTimer=.85,v.aiTag="GLOVE SAVE!",L>44&&n(`FLASHING GLOVE! ${v.name} snags the ${Ie?"slapshot":"shot"} out of mid-air!`,v.team))}else{let Y=m.y<50?15:85,de=at(v.team)?32:168,me=Math.atan2(Y-v.y,de-v.x),ge=Ie?52:44;m.vx=Math.cos(me)*ge,m.vy=Math.sin(me)*ge,m.isShot=!1,m.isSlapshot=!1,v.pickupCooldown=.38;let J=Math.random();if(B&&J<.22){let oe=Math.random();oe<.44?(v.saveType="stack",v.saveTimer=.98,v.aiTag="TWO-PAD STACK!",n(`WHAT A STOP! ${v.name} throws a dramatic two-pad stack across the goal mouth!`,v.team,!0)):oe<.76?(v.saveType="sprawl",v.saveTimer=.95,v.aiTag="DIVING STOP!",n(`DESPERATION LUNGE! ${v.name} dives flat across the crease to rob a sure goal!`,v.team,!0)):(v.saveType="windmill",v.saveTimer=.96,v.aiTag="FULL SPLITS!",n(`UNBELIEVABLE! ${v.name} kicks out into the full splits for a desperation pad stop!`,v.team,!0))}else J<.66?(v.saveType="butterfly",v.saveTimer=.92,v.aiTag="BUTTERFLY!",n(`${v.name} drops into a wide butterfly and steers the rebound to the corner!`,v.team)):J<.84?(v.saveType="kick",v.saveTimer=.76,v.aiTag="KICK SAVE!",n(`Kick SAVE by ${v.name} \u2014 lower pad shoots out to rob the shooter!`,v.team)):(v.saveType="blocker",v.saveTimer=.72,v.aiTag="BLOCKER SAVE",n(`Blocker SAVE by ${v.name} \u2014 deflected safely to the corner!`,v.team))}L>26&&i.sfx&&i.sfx.save(v.saveType,L,Ie);return}}else{let M=m.lastTouchTeam&&m.lastTouchTeam!==v.team,P=j(v.ratings.defense/100,.25,1),U=M?v.r+H.PUCK_R+.8+1.1*P:v.r+H.PUCK_R+2.15;if(Math.hypot(m.x-v.x,m.y-v.y)<U){if(m.isShot&&m.shotTeam!==v.team&&L>82){let D=Math.atan2(m.y-v.y,m.x-v.x)+(Math.random()-.5)*.8;m.vx=Math.cos(D)*32,m.vy=Math.sin(D)*32,m.isShot=!1,m.isSlapshot=!1,v.pickupCooldown=.35,v.aiTag="BLOCK!",i.sfx&&i.sfx.save("blocker",L,!1),n(`${v.name} sacrifices the body to block the ${L>108?"slapshot":"shot"}!`,v.team);return}if(M&&L>40){let D=j(.52*P,.1,.52);if(Math.random()>D){v.pickupCooldown=.32;continue}i.stats.steals[v.team]++,n(`${v.name} intercepts the pass!`,v.team)}Bo(v,i);return}}}let b=Math.hypot(m.vx,m.vy);m.trail.push({x:m.x,y:m.y,speed:b,isShot:!!m.isShot,isSlapshot:!!m.isSlapshot}),m.trail.length>18&&m.trail.shift()}var Yr={},Go=new Map,Vo=new Set;function Zr(i){return Vo.add(i),()=>Vo.delete(i)}function qr(i){for(let e of Vo)try{e(i)}catch{}}function Xo(i){return`data:image/svg+xml;utf8,${encodeURIComponent(i.trim())}`}var Vf=new Set(["minastirith","breeland","moria","rohan","rivendell","mirkwood","erebor","dale","micheldelving","laketown","lothlorien","hobbiton","thorinshall","lindon","buckland","ironhills","osgiliath"]),Kr={blue:`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#1e3a8a" stroke="#ffffff" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#2563eb" stroke="#93c5fd" stroke-width="5"/>
      <polygon points="128,50 134,66 151,66 137,76 142,92 128,82 114,92 119,76 105,66 122,66" fill="#ffffff"/>
      <circle cx="84" cy="84" r="6" fill="#dbeafe"/>
      <circle cx="172" cy="84" r="6" fill="#dbeafe"/>
      <circle cx="70" cy="112" r="5" fill="#dbeafe"/>
      <circle cx="186" cy="112" r="5" fill="#dbeafe"/>
      <path d="M128 96 V192 M128 122 C108 118 92 104 86 92 M128 122 C148 118 164 104 170 92
               M128 144 C106 142 90 132 82 122 M128 144 C150 142 166 132 174 122
               M108 192 Q128 180 148 192"
            fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
    </svg>`,red:`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#7f1d1d" stroke="#ffffff" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#dc2626" stroke="#fca5a5" stroke-width="5"/>
      <path d="M76 92 C76 148 126 178 182 164 L192 140 C146 148 108 126 104 84 Z"
            fill="#fbbf24" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>
      <ellipse cx="187" cy="152" rx="10" ry="16" transform="rotate(20 187 152)" fill="#fef08a" stroke="#7f1d1d" stroke-width="4"/>
      <polygon points="128,54 135,72 154,72 139,83 144,101 128,90 112,101 117,83 102,72 121,72" fill="#fef08a"/>
    </svg>`,green:`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <circle cx="128" cy="128" r="108" fill="#14532d" stroke="#ffffff" stroke-width="12"/>
      <circle cx="128" cy="128" r="92" fill="#16a34a" stroke="#fde047" stroke-width="6"/>
      <circle cx="128" cy="128" r="46" fill="#fef08a" opacity="0.22"/>
      <path d="M84 174 C88 136 104 108 126 84 L154 72 L148 92 L174 102 L166 118 L142 116
               C138 138 148 156 168 174 Z"
            fill="#ffffff" stroke="#14532d" stroke-width="6" stroke-linejoin="round"/>
      <path d="M128 42 V62 M128 194 V214 M42 128 H62 M194 128 H214" stroke="#fde047" stroke-width="8" stroke-linecap="round"/>
    </svg>`,yellow:`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#1c1917" stroke="#ffffff" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#eab308" stroke="#1c1917" stroke-width="6"/>
      <path d="M88 68 C156 96 156 160 88 188" fill="none" stroke="#1c1917" stroke-width="12" stroke-linecap="round"/>
      <line x1="88" y1="68" x2="88" y2="188" stroke="#ffffff" stroke-width="5"/>
      <line x1="68" y1="128" x2="184" y2="128" stroke="#1c1917" stroke-width="10" stroke-linecap="round"/>
      <polygon points="194,128 166,112 172,128 166,144" fill="#1c1917"/>
    </svg>`,cyan:`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <polygon points="128,14 232,74 232,182 128,242 24,182 24,74"
               fill="#0f172a" stroke="#ffffff" stroke-width="12" stroke-linejoin="round"/>
      <polygon points="128,32 216,83 216,173 128,224 40,173 40,83"
               fill="#06b6d4" stroke="#cffafe" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="128,52 164,92 128,132 92,92" fill="#ffffff" stroke="#0f172a" stroke-width="6"/>
      <polygon points="62,178 128,112 194,178" fill="#0f172a" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>
    </svg>`,purple:`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <circle cx="128" cy="128" r="108" fill="#3b0764" stroke="#ffffff" stroke-width="12"/>
      <circle cx="128" cy="128" r="92" fill="#9333ea" stroke="#e9d5ff" stroke-width="5"/>
      <polygon points="128,42 146,102 206,102 156,136 174,196 128,160 82,196 100,136 50,102 110,102"
               fill="#fde047" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="128" cy="128" r="16" fill="#ffffff"/>
    </svg>`,black:`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#090b0f" stroke="#cbd5e1" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#1f242d" stroke="#ef4444" stroke-width="6"/>
      <polygon points="68,108 88,68 108,98 128,58 148,98 168,68 188,108"
               fill="#cbd5e1" stroke="#090b0f" stroke-width="5" stroke-linejoin="round"/>
      <path d="M68 146 Q128 106 188 146 Q128 186 68 146 Z" fill="#f97316" stroke="#ef4444" stroke-width="6"/>
      <ellipse cx="128" cy="146" rx="8" ry="20" fill="#090b0f"/>
    </svg>`,white:`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 16 L224 52 V132 C224 188 182 224 128 242 C74 224 32 188 32 132 V52 Z"
            fill="#f8fafc" stroke="#1e293b" stroke-width="12" stroke-linejoin="round"/>
      <path d="M128 32 L208 62 V130 C208 177 172 208 128 224 C84 208 48 177 48 130 V62 Z"
            fill="#e2e8f0" stroke="#475569" stroke-width="5"/>
      <path d="M102 192 L110 86 L96 64 L116 74 L128 50 L140 74 L160 64 L146 86 L154 192 Z"
            fill="#0f172a" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="128" cy="124" r="10" fill="#f8fafc"/>
    </svg>`};function as(i){return String(i||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function hu({short:i="MEHL",primaryHex:e="#2563eb",secondaryHex:t="#fbbf24",textHex:n="#ffffff"}){let s=as(String(i||"TM").slice(0,4).toUpperCase()),r=s.length>=4?54:s.length===3?64:76,a=`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <path d="M128 14 L226 50 V132 C226 190 183 226 128 244 C73 226 30 190 30 132 V50 Z"
            fill="${as(t)}" stroke="#ffffff" stroke-width="10" stroke-linejoin="round"/>
      <path d="M128 30 L210 60 V130 C210 178 174 210 128 226 C82 210 46 178 46 130 V60 Z"
            fill="${as(e)}" stroke="${as(t)}" stroke-width="6"/>
      <polygon points="128,50 135,68 154,68 139,79 144,97 128,86 112,97 117,79 102,68 121,68"
               fill="${as(t)}"/>
      <text x="128" y="158" text-anchor="middle" dominant-baseline="central"
            font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
            font-weight="900" font-size="${r}" letter-spacing="2"
            fill="${as(n)}" stroke="rgba(0,0,0,0.45)" stroke-width="4" paint-order="stroke">${s}</text>
    </svg>`;return Xo(a)}function Wf(i){if(typeof document>"u"||!i||!i.naturalWidth)return i;try{let n=document.createElement("canvas");n.width=256,n.height=256;let s=n.getContext("2d");s.drawImage(i,0,0,256,256);let r=s.getImageData(0,0,256,256),a=r.data,o=[0,1020,255*256*4,(255*256+255)*4];if(o.some(b=>a[b+3]<240))return i;let l=0,c=0,u=0;for(let b of o)l+=a[b],c+=a[b+1],u+=a[b+2];l/=4,c/=4,u/=4;for(let b of o)if(Math.hypot(a[b]-l,a[b+1]-c,a[b+2]-u)>28)return i;let h=new Uint8Array(256*256),d=new Int32Array(256*256),f=0,m=0,y=(b,g)=>{let S=g*256+b;h[S]||(h[S]=1,d[m++]=S)};for(let b=0;b<256;b++)y(b,0),y(b,255);for(let b=0;b<256;b++)y(0,b),y(255,b);let _=34,p=48;for(;f<m;){let b=d[f++],g=b*4,S=Math.hypot(a[g]-l,a[g+1]-c,a[g+2]-u);if(S<=_){a[g+3]=0;let w=b%256,A=b/256|0;w>0&&y(w-1,A),w<255&&y(w+1,A),A>0&&y(w,A-1),A<255&&y(w,A+1)}else S<=p&&(a[g+3]=Math.round(255*(S-_)/(p-_)))}let x=document.createElement("canvas");return x.width=256,x.height=256,x.getContext("2d").putImageData(r,0,0),s.clearRect(0,0,256,256),s.save(),s.shadowColor="rgba(15, 23, 42, 0.9)",s.shadowBlur=4,s.drawImage(x,0,0),s.drawImage(x,0,0),s.restore(),n.complete=!0,n.naturalWidth=256,n.naturalHeight=256,n}catch{return i}}var Wo=new Map;function jr(i){if(!(!i||typeof i!="object"))for(let[e,t]of Object.entries(i))e&&typeof t=="string"&&t&&(Wo.set(e,t),qr(e))}function Xf(){if(typeof window>"u"||!window.location)return!1;let i=window.location.protocol||"";return i==="about:"||i==="data:"||i==="blob:"}function zo(i){if(!i||typeof i!="string"||i.startsWith("data:")||i.startsWith("http://")||i.startsWith("https://"))return i;if(i.startsWith("./")&&typeof Yr<"u"&&Yr.url&&/^https?:|^file:/i.test(Yr.url))try{return new URL(i,Yr.url).href}catch{return i}return i}function $n(i,e=null,t=null){if(t&&t.startsWith("data:"))return t;if(Wo.has(i))return Wo.get(i);if(!Xf()){if(Vf.has(i)&&(!t||t.startsWith("./logos/")))return zo(`./logos/${i}.png`);if(t)return zo(t);if(e&&e.logoUrl)return zo(e.logoUrl)}return Kr[i]?Xo(Kr[i]):hu({short:e&&e.short||String(i||"TM").slice(0,3).toUpperCase(),primaryHex:e&&e.hex||"#2563eb",secondaryHex:e&&e.secondaryHex||"#fbbf24",textHex:e&&e.textHex||"#ffffff"})}function Ln(i,e=null,t=null){if(typeof Image>"u")return null;let n=$n(i,e,t),s=`${i}|${n}`;if(Go.has(s)){let a=Go.get(s);return a.ready?a.processed:a.fallbackImg}let r={img:new Image,processed:null,ready:!1,fallbackImg:null};if(!n.startsWith("data:")){r.img.crossOrigin="anonymous";let a=Kr[i]?Xo(Kr[i]):hu({short:e&&e.short||String(i||"TM").slice(0,3).toUpperCase(),primaryHex:e&&e.hex||"#2563eb",secondaryHex:e&&e.secondaryHex||"#fbbf24",textHex:e&&e.textHex||"#ffffff"}),o=new Image;o.onload=()=>qr(i),o.src=a,r.fallbackImg=o}return r.img.onload=()=>{r.processed=Wf(r.img),r.ready=!0,qr(i)},r.img.onerror=()=>{qr(i)},Go.set(s,r),r.img.src=n,r.ready?r.processed:r.fallbackImg}function uu(i){i.beginPath(),i.moveTo(H.CORNER_R,0),i.lineTo(H.W-H.CORNER_R,0),i.arcTo(H.W,0,H.W,H.CORNER_R,H.CORNER_R),i.lineTo(H.W,H.H-H.CORNER_R),i.arcTo(H.W,H.H,H.W-H.CORNER_R,H.H,H.CORNER_R),i.lineTo(H.CORNER_R,H.H),i.arcTo(0,H.H,0,H.H-H.CORNER_R,H.CORNER_R),i.lineTo(0,H.CORNER_R),i.arcTo(0,0,H.CORNER_R,0,H.CORNER_R),i.closePath()}function $o(i){let e=i.width,t=i.height,n=Math.min(e,t)*.025,s=Math.min((e-n*2)/H.W,(t-n*2)/H.H),r=(e-H.W*s)/2,a=(t-H.H*s)/2;return{W:e,H:t,scale:s,ox:r,oy:a}}function du(i,e,t){let{W:n,H:s,scale:r,ox:a,oy:o}=$o(i);e.save(),e.clearRect(0,0,n,s),e.translate(a,o),e.scale(r,r),uu(e),e.fillStyle="#edf5fc",e.fill(),e.save(),e.clip(),e.strokeStyle="rgba(220, 38, 38, 0.55)",e.lineWidth=.65,e.beginPath(),e.moveTo(H.GOAL_LEFT_X,0),e.lineTo(H.GOAL_LEFT_X,H.H),e.moveTo(H.GOAL_RIGHT_X,0),e.lineTo(H.GOAL_RIGHT_X,H.H),e.stroke(),e.strokeStyle="rgba(37, 99, 235, 0.52)",e.lineWidth=1.35,e.beginPath(),e.moveTo(72,0),e.lineTo(72,H.H),e.moveTo(128,0),e.lineTo(128,H.H),e.stroke();let l=t.matchup&&t.matchup.right||"red",c=rt[l]||rt.red,u=Ln(l,c),h=!!(u&&u.complete&&u.naturalWidth>0);h&&(e.save(),e.beginPath(),e.arc(100,50,14.2,0,Math.PI*2),e.clip(),e.globalAlpha=.72,e.drawImage(u,100-11.2,50-11.2,22.4,22.4),e.restore()),e.strokeStyle="rgba(220, 38, 38, 0.62)",e.beginPath(),h?(e.moveTo(100,0),e.lineTo(100,35.5),e.moveTo(100,64.5),e.lineTo(100,H.H)):(e.moveTo(100,0),e.lineTo(100,H.H)),e.stroke(),e.strokeStyle="rgba(37, 99, 235, 0.45)",e.lineWidth=.65,e.beginPath(),e.arc(100,50,15,0,Math.PI*2),e.stroke(),e.strokeStyle="rgba(220, 38, 38, 0.35)";for(let[f,m]of[[38,28],[38,72],[162,28],[162,72]])e.beginPath(),e.arc(f,m,13,0,Math.PI*2),e.stroke(),e.fillStyle="rgba(220, 38, 38, 0.55)",e.beginPath(),e.arc(f,m,.9,0,Math.PI*2),e.fill();if((t.phase==="faceoff"||t.phase==="whistle")&&(e.strokeStyle="rgba(245, 158, 11, 0.85)",e.lineWidth=.9,e.beginPath(),e.arc(t.nextFaceoffDot.x,t.nextFaceoffDot.y,4.2,0,Math.PI*2),e.stroke()),e.fillStyle="rgba(37, 99, 235, 0.75)",e.beginPath(),e.arc(100,50,1.1,0,Math.PI*2),e.fill(),e.fillStyle="rgba(59, 130, 246, 0.24)",e.strokeStyle="rgba(220, 38, 38, 0.55)",e.lineWidth=.5,e.beginPath(),e.arc(H.GOAL_LEFT_X,50,6.8,-Math.PI/2,Math.PI/2),e.closePath(),e.fill(),e.stroke(),e.beginPath(),e.arc(H.GOAL_RIGHT_X,50,6.8,Math.PI/2,-Math.PI/2),e.closePath(),e.fill(),e.stroke(),t.phase==="goal"&&t.statusTeam){let f=at(t.statusTeam)?193.5:6.5;e.fillStyle="rgba(239, 68, 68, 0.55)",e.beginPath(),e.arc(f,50,5.5,0,Math.PI*2),e.fill()}e.fillStyle="rgba(15, 23, 42, 0.14)",e.strokeStyle="#dc2626",e.lineWidth=.85,e.fillRect(9.2,H.GOAL_Y_MIN,H.GOAL_LEFT_X-9.2,H.GOAL_Y_MAX-H.GOAL_Y_MIN),e.strokeRect(9.2,H.GOAL_Y_MIN,H.GOAL_LEFT_X-9.2,H.GOAL_Y_MAX-H.GOAL_Y_MIN),e.fillRect(H.GOAL_RIGHT_X,H.GOAL_Y_MIN,190.8-H.GOAL_RIGHT_X,H.GOAL_Y_MAX-H.GOAL_Y_MIN),e.strokeRect(H.GOAL_RIGHT_X,H.GOAL_Y_MIN,190.8-H.GOAL_RIGHT_X,H.GOAL_Y_MAX-H.GOAL_Y_MIN),t.showOverlay&&$f(e,t,r);let d=t.puck;if(d.trail.length>=2)for(let f=1;f<d.trail.length;f++){let m=d.trail[f-1],y=d.trail[f],_=f/d.trail.length,p=_*(d.isSlapshot?.65:d.isShot?.55:.42);e.strokeStyle=`rgba(100, 116, 139, ${p})`,e.lineWidth=H.PUCK_R*(d.isSlapshot?2.1:1.6)*_,e.lineCap="round",e.beginPath(),e.moveTo(m.x,m.y),e.lineTo(y.x,y.y),e.stroke()}for(let f of t.players){let m=f.id===t.selectedId,y=d.owner===f,_=rt[f.teamId||f.team]||rt.blue,p=f.isGoalie&&f.build&&f.build.heightFt<4.5?2.9:f.r;m&&(e.strokeStyle="#f59e0b",e.lineWidth=.9,e.beginPath(),e.arc(f.x,f.y,p+1.8,0,Math.PI*2),e.stroke()),f.slapWindupTimer>0&&y?(e.strokeStyle="rgba(239, 68, 68, 0.92)",e.lineWidth=1.05,e.beginPath(),e.arc(f.x,f.y,p+1.25,0,Math.PI*2),e.stroke()):y&&(e.strokeStyle=f.isGoalie?"rgba(245, 158, 11, 0.95)":"rgba(16, 185, 129, 0.88)",e.lineWidth=.85,e.beginPath(),e.arc(f.x,f.y,p+1.1,0,Math.PI*2),e.stroke()),e.strokeStyle="#334155",e.lineWidth=.7,e.beginPath(),e.moveTo(f.x+Math.cos(f.facing+.5)*p*.7,f.y+Math.sin(f.facing+.5)*p*.7),e.lineTo(f.x+Math.cos(f.facing)*(p+1.8),f.y+Math.sin(f.facing)*(p+1.8)),e.stroke(),e.save(),f.knockdownTimer>0&&(e.globalAlpha=.58),e.fillStyle=f.isGoalie?_.goalieHex:_.hex,e.strokeStyle=f.isCaptain?f.teamId==="yellow"?"#0f172a":"#fbbf24":_.strokeHex,e.lineWidth=f.isCaptain?.95:.75,e.beginPath(),e.arc(f.x,f.y,p,0,Math.PI*2),e.fill(),e.stroke(),e.restore();let x=Math.min(p*1.15,Math.max(2.5,12/r));e.fillStyle=_.textHex,e.font=`bold ${x.toFixed(2)}px sans-serif`,e.textAlign="center",e.textBaseline="middle",e.fillText(f.role,f.x,f.y+.15);let b=Math.max(2.6,11.5/r);e.font=`800 ${b.toFixed(2)}px sans-serif`;let g=f.isCaptain?`${f.name} (C)`:f.name,S=f.y+p+b*.75+.45;if(e.fillStyle="#000000",e.fillText(g,f.x,S),t.showOverlay&&(!f.isGoalie||y||f.saveTimer>0)){let w=Math.max(2.15,9.5/r);e.font=`700 ${w.toFixed(2)}px sans-serif`,e.fillStyle="rgba(0, 0, 0, 0.68)",e.fillText(f.aiTag,f.x,S+w+.4)}}e.fillStyle="#000000",e.beginPath(),e.arc(d.x,d.y,H.PUCK_R,0,Math.PI*2),e.fill(),e.restore(),uu(e),e.strokeStyle="#475569",e.lineWidth=1.4,e.stroke(),e.restore()}function $f(i,e,t){let n=e.puck.owner;for(let s of e.players){if(s.isGoalie||s===n||Math.hypot(s.targetX-s.x,s.targetY-s.y)<4)continue;let r=rt[s.teamId||s.team]||rt.blue;i.save(),i.setLineDash([1.4,1.6]),i.strokeStyle=r.lineRgba,i.lineWidth=.55,i.beginPath(),i.moveTo(s.x,s.y),i.lineTo(s.targetX,s.targetY),i.stroke(),i.fillStyle=r.lineRgba,i.beginPath(),i.arc(s.targetX,s.targetY,1.2,0,Math.PI*2),i.fill(),i.restore()}if(n&&!n.isGoalie&&n.debugScores){for(let s of n.debugScores.passOptions||[]){let r=s.target;i.save(),i.setLineDash([2,1.5]),i.lineWidth=s.score>=52&&!s.blocked?.9:.6,i.strokeStyle=s.blocked?"rgba(239, 68, 68, 0.50)":s.score>=52?"rgba(16, 185, 129, 0.82)":"rgba(100, 116, 139, 0.42)",i.beginPath(),i.moveTo(n.x,n.y),i.lineTo(r.x,r.y),i.stroke();let a=(n.x+r.x)/2,o=(n.y+r.y)/2,l=Math.max(2.6,12/t);i.font=`bold ${l.toFixed(2)}px sans-serif`;let c=`P:${s.score}`,u=i.measureText(c).width+2,h=l+1;i.fillStyle=s.blocked?"rgba(185, 28, 28, 0.85)":"rgba(5, 150, 105, 0.88)",i.beginPath(),i.roundRect(a-u/2,o-h/2,u,h,1),i.fill(),i.fillStyle="#ffffff",i.textAlign="center",i.textBaseline="middle",i.fillText(c,a,o+.1),i.restore()}if(n.debugScores.shoot>20){let s=Xn(n.team);i.save(),i.setLineDash([1.2,1.2]),i.strokeStyle=n.debugScores.shoot>=52?"rgba(239, 68, 68, 0.78)":"rgba(245, 158, 11, 0.45)",i.lineWidth=.8,i.beginPath(),i.moveTo(n.x,n.y),i.lineTo(s,50),i.stroke(),i.restore()}}}var Jr=class{constructor(){this.ctx=null,this.masterGain=null,this.enabled=!0,this.volume=.75,this.whiteBuffer=null,this.pinkBuffer=null,this.skateSource=null,this.skateGain=null,this.skateBand=null,this.smoothSkateGain=0,this.edgeScrapeCooldown=.25,this.prevAngles=new Map,this._installUnlockListeners()}_installUnlockListeners(){let e=()=>{this.enabled&&this.ensureContext()};["pointerdown","keydown","touchstart"].forEach(t=>{window.addEventListener(t,e,{passive:!0})})}ensureContext(){if(!this.enabled)return null;if(!this.ctx){let e=window.AudioContext||window.webkitAudioContext;if(!e)return null;this.ctx=new e,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.enabled?this.volume:0;let t=this.ctx.createDynamicsCompressor();t.threshold.value=-10,t.knee.value=12,t.ratio.value=4,t.attack.value=.004,t.release.value=.16,this.masterGain.connect(t),t.connect(this.ctx.destination),this._buildNoiseBuffers(),this._startSkatingBed()}return this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),this.ctx}setEnabled(e){this.enabled=!!e,this.enabled&&this.ensureContext(),this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(this.enabled?this.volume:0,this.ctx.currentTime,.03)}setVolume(e){this.volume=j(Number(e)||0,0,1),this.masterGain&&this.ctx&&this.enabled&&this.masterGain.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.03)}_buildNoiseBuffers(){let e=this.ctx.sampleRate,t=e*2;this.whiteBuffer=this.ctx.createBuffer(1,t,e);let n=this.whiteBuffer.getChannelData(0);for(let d=0;d<t;d++)n[d]=Math.random()*2-1;this.pinkBuffer=this.ctx.createBuffer(1,t,e);let s=this.pinkBuffer.getChannelData(0),r=0,a=0,o=0,l=0,c=0,u=0,h=0;for(let d=0;d<t;d++){let f=Math.random()*2-1;r=.99886*r+f*.0555179,a=.99332*a+f*.0750759,o=.969*o+f*.153852,l=.8665*l+f*.3104856,c=.55*c+f*.5329522,u=-.7616*u-f*.016898,s[d]=(r+a+o+l+c+u+h+f*.5362)*.11,h=f*.115926}}_startSkatingBed(){if(!this.ctx||!this.pinkBuffer||this.skateSource)return;let e=this.ctx.createBufferSource();e.buffer=this.pinkBuffer,e.loop=!0;let t=this.ctx.createBiquadFilter();t.type="highpass",t.frequency.value=1150;let n=this.ctx.createBiquadFilter();n.type="bandpass",n.frequency.value=2350,n.Q.value=.85;let s=this.ctx.createBiquadFilter();s.type="lowpass",s.frequency.value=4400;let r=this.ctx.createGain();r.gain.value=0,e.connect(t),t.connect(n),n.connect(s),s.connect(r),r.connect(this.masterGain),e.start(),this.skateSource=e,this.skateBand=n,this.skateGain=r}_playNoiseBurst({duration:e=.06,filterType:t="bandpass",freq:n=1200,freqEnd:s=null,q:r=1.2,gain:a=.15,attack:o=.002,pink:l=!1,delay:c=0}){let u=this.ctx;if(!u||!this.enabled||u.state!=="running")return;let h=u.currentTime+c,d=u.createBufferSource();d.buffer=l?this.pinkBuffer:this.whiteBuffer;let f=Math.max(.01,d.buffer.duration-e-.05),m=Math.random()*f,y=u.createBiquadFilter();y.type=t,y.frequency.setValueAtTime(n,h),s&&y.frequency.exponentialRampToValueAtTime(Math.max(40,s),h+e),y.Q.value=r;let _=u.createGain();_.gain.setValueAtTime(1e-4,h),_.gain.linearRampToValueAtTime(a,h+o),_.gain.exponentialRampToValueAtTime(1e-4,h+e),d.connect(y),y.connect(_),_.connect(this.masterGain),d.start(h,m,e+.02),d.stop(h+e+.03)}_playToneDrop({type:e="sine",fStart:t=150,fEnd:n=45,duration:s=.09,gain:r=.25,attack:a=.002,delay:o=0}){let l=this.ctx;if(!l||!this.enabled||l.state!=="running")return;let c=l.currentTime+o,u=l.createOscillator();u.type=e,u.frequency.setValueAtTime(t,c),u.frequency.exponentialRampToValueAtTime(Math.max(20,n),c+s);let h=l.createGain();h.gain.setValueAtTime(1e-4,c),h.gain.linearRampToValueAtTime(r,c+a),h.gain.exponentialRampToValueAtTime(1e-4,c+s),u.connect(h),h.connect(this.masterGain),u.start(c),u.stop(c+s+.02)}updateSkating(e,t){if(!this.ctx||!this.skateGain)return;if(!this.enabled||e.paused||e.phase!=="play"||this.ctx.state!=="running"){this.smoothSkateGain=j(this.smoothSkateGain-t*.12,0,1),this.skateGain.gain.setTargetAtTime(0,this.ctx.currentTime,.06);return}let n=0,s=0;for(let o of e.players){if(o.isGoalie||o.knockdownTimer>0)continue;let l=Math.hypot(o.vx,o.vy);n+=l;let c=this.prevAngles.get(o.id)??o.facing,u=Math.abs(o.facing-c);u>Math.PI&&(u=Math.PI*2-u),this.prevAngles.set(o.id,o.facing);let h=t>1e-4?u/t:0;l>24&&h>1.8&&(s=Math.max(s,j(l/40*(h/6),0,1)))}let r=j(n/216,0,1),a=.0035+r*.0135;this.skateGain.gain.setTargetAtTime(a,this.ctx.currentTime,.08),this.skateBand&&this.skateBand.frequency.setTargetAtTime(2050+r*650,this.ctx.currentTime,.1),this.edgeScrapeCooldown-=t,s>.38&&this.edgeScrapeCooldown<=0&&(this.edgeScrapeCooldown=.34+Math.random()*.35,this._playNoiseBurst({duration:.085,filterType:"bandpass",freq:2950,freqEnd:1850,q:2.1,gain:.018+s*.018,attack:.012,pink:!0}))}pass(e=80){if(!this.ctx||!this.enabled||this.ctx.state!=="running")return;let t=j(e/95,.5,1.15);this._playToneDrop({type:"triangle",fStart:220,fEnd:82,duration:.036,gain:.15*t}),this._playNoiseBurst({duration:.032,filterType:"bandpass",freq:1450,freqEnd:820,q:1.8,gain:.13*t})}passReceive(e=70){if(!this.ctx||!this.enabled||this.ctx.state!=="running")return;let t=j(e/90,.45,1.1);this._playToneDrop({type:"sine",fStart:155,fEnd:58,duration:.042,gain:.14*t}),this._playNoiseBurst({duration:.026,filterType:"lowpass",freq:1350,freqEnd:650,q:.9,gain:.085*t,pink:!0})}shot(e=100,t=!1){if(!(!this.ctx||!this.enabled||this.ctx.state!=="running"))if(t)this._playToneDrop({type:"sine",fStart:150,fEnd:42,duration:.085,gain:.34}),this._playToneDrop({type:"triangle",fStart:340,fEnd:92,duration:.045,gain:.24}),this._playNoiseBurst({duration:.055,filterType:"bandpass",freq:1850,freqEnd:780,q:1.3,gain:.3}),this._playNoiseBurst({duration:.028,filterType:"highpass",freq:2600,q:.7,gain:.15});else{let n=j(e/108,.65,1.15);this._playToneDrop({type:"triangle",fStart:255,fEnd:74,duration:.052,gain:.21*n}),this._playNoiseBurst({duration:.04,filterType:"bandpass",freq:1750,freqEnd:880,q:1.5,gain:.19*n})}}stickTap(){!this.ctx||!this.enabled||this.ctx.state!=="running"||(this._playToneDrop({type:"triangle",fStart:420,fEnd:165,duration:.024,gain:.09}),this._playNoiseBurst({duration:.018,filterType:"bandpass",freq:2100,q:2.4,gain:.08}))}save(e="butterfly",t=85,n=!1){if(!this.ctx||!this.enabled||this.ctx.state!=="running")return;let s=j(t/105,.55,1.25)*(n?1.15:1);this._playToneDrop({type:"sine",fStart:132,fEnd:38,duration:.125,gain:.34*s}),this._playToneDrop({type:"triangle",fStart:96,fEnd:34,duration:.095,gain:.2*s}),e==="glove"||e==="windmill"?this._playNoiseBurst({duration:.042,filterType:"bandpass",freq:1020,freqEnd:540,q:2.3,gain:.2*s}):e==="blocker"?this._playNoiseBurst({duration:.045,filterType:"bandpass",freq:680,freqEnd:380,q:1.6,gain:.19*s,pink:!0}):this._playNoiseBurst({duration:.055,filterType:"lowpass",freq:620,freqEnd:240,q:.9,gain:.22*s,pink:!0})}postHit(e=90){let t=this.ctx;if(!t||!this.enabled||t.state!=="running")return;let n=j(e/95,.35,1.2),s=t.currentTime;this._playNoiseBurst({duration:.016,filterType:"bandpass",freq:2900,q:2,gain:.2*n});let r=[{f:1420,dur:.52,g:.16},{f:2165,dur:.44,g:.14},{f:2940,dur:.34,g:.09},{f:3810,dur:.24,g:.06}];for(let a of r){let o=t.createOscillator();o.type="sine",o.frequency.setValueAtTime(a.f*(.992+Math.random()*.016),s);let l=t.createGain();l.gain.setValueAtTime(1e-4,s),l.gain.linearRampToValueAtTime(a.g*n,s+.002),l.gain.exponentialRampToValueAtTime(1e-4,s+a.dur),o.connect(l),l.connect(this.masterGain),o.start(s),o.stop(s+a.dur+.02)}}bodyCheck(e=42,t=!1){if(!this.ctx||!this.enabled||this.ctx.state!=="running")return;let n=j(e/46,.75,1.25);this._playToneDrop({type:"sine",fStart:112,fEnd:31,duration:.18,gain:.38*n}),this._playToneDrop({type:"triangle",fStart:84,fEnd:28,duration:.14,gain:.24*n}),this._playNoiseBurst({duration:.11,filterType:"bandpass",freq:440,freqEnd:210,q:1.1,gain:.24*n,attack:.004,pink:!0}),t&&(this._playToneDrop({type:"sine",fStart:92,fEnd:38,duration:.22,gain:.28*n,delay:.025}),this._playNoiseBurst({duration:.2,filterType:"bandpass",freq:1180,freqEnd:520,q:2.2,gain:.16*n,attack:.01,delay:.025}))}bump(){!this.ctx||!this.enabled||this.ctx.state!=="running"||this._playToneDrop({type:"sine",fStart:95,fEnd:40,duration:.075,gain:.13})}goalHorn(){let e=this.ctx;if(!e||!this.enabled||e.state!=="running")return;let t=e.currentTime,n=[73.42,146.83,147.6,185,220,221.1],s=[{start:0,dur:.88},{start:1.04,dur:1.25}];for(let r of s){let a=t+r.start,o=a+r.dur,l=e.createBiquadFilter();l.type="lowpass",l.frequency.setValueAtTime(980,a),l.Q.value=1.4;let c=e.createGain();c.gain.setValueAtTime(1e-4,a),c.gain.linearRampToValueAtTime(.24,a+.045),c.gain.setValueAtTime(.24,o-.12),c.gain.exponentialRampToValueAtTime(1e-4,o),l.connect(c),c.connect(this.masterGain);for(let u of n){let h=e.createOscillator();h.type="sawtooth",h.frequency.setValueAtTime(u,a);let d=e.createGain();d.gain.value=u<100?.26:.17,h.connect(d),d.connect(l),h.start(a),h.stop(o+.03)}}this._playNoiseBurst({duration:2.5,filterType:"bandpass",freq:780,freqEnd:560,q:.75,gain:.14,attack:.22,pink:!0})}};var Ji={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Qi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Yf=0,fu=1,qf=2;var Od=1,xo=2,Qn=3,mn=0,en=1,Rt=2,Si=0,As=1,pu=2,mu=3,gu=4,Kf=5,zi=100,Zf=101,jf=102,Jf=103,Qf=104,ep=200,tp=201,np=202,ip=203,Rl=204,Cl=205,sp=206,rp=207,ap=208,op=209,lp=210,cp=211,hp=212,up=213,dp=214,Pl=0,Il=1,Ll=2,Is=3,Dl=4,Nl=5,Ol=6,Ul=7,Ud=0,fp=1,pp=2,wi=0,mp=1,gp=2,_p=3,jc=4,yp=5,xp=6,vp=7,_u="attached",bp="detached",Fd=300,Ls=301,Ds=302,Fl=303,kl=304,vo=306,Xi=1e3,ei=1001,pr=1002,$t=1003,Jc=1004;var Ms=1005;var Qt=1006,lr=1007;var Nn=1008;var ii=1009,kd=1010,Bd=1011,mr=1012,Qc=1013,$i=1014,An=1015,Lr=1016,eh=1017,th=1018,Ns=1020,Hd=35902,Gd=1021,zd=1022,fn=1023,Vd=1024,Wd=1025,Rs=1026,Os=1027,nh=1028,ih=1029,Xd=1030,sh=1031;var rh=1033,Ca=33776,Pa=33777,Ia=33778,La=33779,Bl=35840,Hl=35841,Gl=35842,zl=35843,Vl=36196,Wl=37492,Xl=37496,$l=37808,Yl=37809,ql=37810,Kl=37811,Zl=37812,jl=37813,Jl=37814,Ql=37815,ec=37816,tc=37817,nc=37818,ic=37819,sc=37820,rc=37821,Da=36492,ac=36494,oc=36495,$d=36283,lc=36284,cc=36285,hc=36286,Mp=2200,Sp=2201,wp=2202,Us=2300,Fs=2301,Yo=2302,Ss=2400,ws=2401,Na=2402,ah=2500,Tp=2501,Yd=0,bo=1,Dr=2,Ep=3200,Ap=3201;var qd=0,Rp=1,bi="",Tt="srgb",Yt="srgb-linear",Mo="linear",mt="srgb";var os=7680;var yu=519,Cp=512,Pp=513,Ip=514,Kd=515,Lp=516,Dp=517,Np=518,Op=519,uc=35044;var xu="300 es",ti=2e3,Oa=2001,On=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Wt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],vu=1234567,cr=Math.PI/180,ks=180/Math.PI;function pn(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Wt[i&255]+Wt[i>>8&255]+Wt[i>>16&255]+Wt[i>>24&255]+"-"+Wt[e&255]+Wt[e>>8&255]+"-"+Wt[e>>16&15|64]+Wt[e>>24&255]+"-"+Wt[t&63|128]+Wt[t>>8&255]+"-"+Wt[t>>16&255]+Wt[t>>24&255]+Wt[n&255]+Wt[n>>8&255]+Wt[n>>16&255]+Wt[n>>24&255]).toLowerCase()}function Dt(i,e,t){return Math.max(e,Math.min(t,i))}function oh(i,e){return(i%e+e)%e}function Up(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Fp(i,e,t){return i!==e?(t-i)/(e-i):0}function hr(i,e,t){return(1-t)*i+t*e}function kp(i,e,t,n){return hr(i,e,1-Math.exp(-t*n))}function Bp(i,e=1){return e-Math.abs(oh(i,e*2)-e)}function Hp(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Gp(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function zp(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Vp(i,e){return i+Math.random()*(e-i)}function Wp(i){return i*(.5-Math.random())}function Xp(i){i!==void 0&&(vu=i);let e=vu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function $p(i){return i*cr}function Yp(i){return i*ks}function qp(i){return(i&i-1)===0&&i!==0}function Kp(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Zp(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function jp(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),u=a((e+n)/2),h=r((e-n)/2),d=a((e-n)/2),f=r((n-e)/2),m=a((n-e)/2);switch(s){case"XYX":i.set(o*u,l*h,l*d,o*c);break;case"YZY":i.set(l*d,o*u,l*h,o*c);break;case"ZXZ":i.set(l*h,l*d,o*u,o*c);break;case"XZX":i.set(o*u,l*m,l*f,o*c);break;case"YXY":i.set(l*f,o*u,l*m,o*c);break;case"ZYZ":i.set(l*m,l*f,o*u,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function En(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ft(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var So={DEG2RAD:cr,RAD2DEG:ks,generateUUID:pn,clamp:Dt,euclideanModulo:oh,mapLinear:Up,inverseLerp:Fp,lerp:hr,damp:kp,pingpong:Bp,smoothstep:Hp,smootherstep:Gp,randInt:zp,randFloat:Vp,randFloatSpread:Wp,seededRandom:Xp,degToRad:$p,radToDeg:Yp,isPowerOfTwo:qp,ceilPowerOfTwo:Kp,floorPowerOfTwo:Zp,setQuaternionFromProperEuler:jp,normalize:ft,denormalize:En},he=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Dt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ke=class i{constructor(e,t,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=l,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],u=n[4],h=n[7],d=n[2],f=n[5],m=n[8],y=s[0],_=s[3],p=s[6],x=s[1],b=s[4],g=s[7],S=s[2],w=s[5],A=s[8];return r[0]=a*y+o*x+l*S,r[3]=a*_+o*b+l*w,r[6]=a*p+o*g+l*A,r[1]=c*y+u*x+h*S,r[4]=c*_+u*b+h*w,r[7]=c*p+u*g+h*A,r[2]=d*y+f*x+m*S,r[5]=d*_+f*b+m*w,r[8]=d*p+f*g+m*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-n*r*u+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=u*a-o*c,d=o*l-u*r,f=c*r-a*l,m=t*h+n*d+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/m;return e[0]=h*y,e[1]=(s*c-u*n)*y,e[2]=(o*n-s*a)*y,e[3]=d*y,e[4]=(u*t-s*l)*y,e[5]=(s*r-o*t)*y,e[6]=f*y,e[7]=(n*l-c*t)*y,e[8]=(a*t-n*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(qo.makeScale(e,t)),this}rotate(e){return this.premultiply(qo.makeRotation(-e)),this}translate(e,t){return this.premultiply(qo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},qo=new Ke;function Zd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function gr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Jp(){let i=gr("canvas");return i.style.display="block",i}var bu={};function ar(i){i in bu||(bu[i]=!0,console.warn(i))}function Qp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function em(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function tm(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var it={enabled:!0,workingColorSpace:Yt,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===mt&&(i.r=ni(i.r),i.g=ni(i.g),i.b=ni(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===mt&&(i.r=Cs(i.r),i.g=Cs(i.g),i.b=Cs(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===bi?Mo:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function ni(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Cs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Mu=[.64,.33,.3,.6,.15,.06],Su=[.2126,.7152,.0722],wu=[.3127,.329],Tu=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Eu=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);it.define({[Yt]:{primaries:Mu,whitePoint:wu,transfer:Mo,toXYZ:Tu,fromXYZ:Eu,luminanceCoefficients:Su,workingColorSpaceConfig:{unpackColorSpace:Tt},outputColorSpaceConfig:{drawingBufferColorSpace:Tt}},[Tt]:{primaries:Mu,whitePoint:wu,transfer:mt,toXYZ:Tu,fromXYZ:Eu,luminanceCoefficients:Su,outputColorSpaceConfig:{drawingBufferColorSpace:Tt}}});var ls,dc=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{ls===void 0&&(ls=gr("canvas")),ls.width=e.width,ls.height=e.height;let n=ls.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=ls}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=gr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ni(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ni(t[n]/255)*255):t[n]=ni(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},nm=0,Ua=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:nm++}),this.uuid=pn(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Ko(s[a].image)):r.push(Ko(s[a]))}else r=Ko(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Ko(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?dc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var im=0,Gt=class i extends On{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=ei,s=ei,r=Qt,a=Nn,o=fn,l=ii,c=i.DEFAULT_ANISOTROPY,u=bi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:im++}),this.uuid=pn(),this.name="",this.source=new Ua(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new he(0,0),this.repeat=new he(1,1),this.center=new he(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Fd)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Xi:e.x=e.x-Math.floor(e.x);break;case ei:e.x=e.x<0?0:1;break;case pr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Xi:e.y=e.y-Math.floor(e.y);break;case ei:e.y=e.y<0?0:1;break;case pr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Gt.DEFAULT_IMAGE=null;Gt.DEFAULT_MAPPING=Fd;Gt.DEFAULT_ANISOTROPY=1;var ct=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],m=l[9],y=l[2],_=l[6],p=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-y)<.01&&Math.abs(m-_)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+y)<.1&&Math.abs(m+_)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(c+1)/2,g=(f+1)/2,S=(p+1)/2,w=(u+d)/4,A=(h+y)/4,L=(m+_)/4;return b>g&&b>S?b<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(b),s=w/n,r=A/n):g>S?g<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(g),n=w/s,r=L/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=A/r,s=L/r),this.set(n,s,r,t),this}let x=Math.sqrt((_-m)*(_-m)+(h-y)*(h-y)+(d-u)*(d-u));return Math.abs(x)<.001&&(x=1),this.x=(_-m)/x,this.y=(h-y)/x,this.z=(d-u)/x,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},fc=class extends On{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new ct(0,0,e,t),this.scissorTest=!1,this.viewport=new ct(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Qt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Gt(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Ua(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},si=class extends fc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Fa=class extends Gt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=$t,this.minFilter=$t,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var pc=class extends Gt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=$t,this.minFilter=$t,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ht=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3],d=r[a+0],f=r[a+1],m=r[a+2],y=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=m,e[t+3]=y;return}if(h!==y||l!==d||c!==f||u!==m){let _=1-o,p=l*d+c*f+u*m+h*y,x=p>=0?1:-1,b=1-p*p;if(b>Number.EPSILON){let S=Math.sqrt(b),w=Math.atan2(S,p*x);_=Math.sin(_*w)/S,o=Math.sin(o*w)/S}let g=o*x;if(l=l*_+d*g,c=c*_+f*g,u=u*_+m*g,h=h*_+y*g,_===1-o){let S=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=S,c*=S,u*=S,h*=S}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],u=n[s+3],h=r[a],d=r[a+1],f=r[a+2],m=r[a+3];return e[t]=o*m+u*h+l*f-c*d,e[t+1]=l*m+u*d+c*h-o*f,e[t+2]=c*m+u*f+o*d-l*h,e[t+3]=u*m-o*h-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(s/2),h=o(r/2),d=l(n/2),f=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=d*u*h+c*f*m,this._y=c*f*h-d*u*m,this._z=c*u*m+d*f*h,this._w=c*u*h-d*f*m;break;case"YXZ":this._x=d*u*h+c*f*m,this._y=c*f*h-d*u*m,this._z=c*u*m-d*f*h,this._w=c*u*h+d*f*m;break;case"ZXY":this._x=d*u*h-c*f*m,this._y=c*f*h+d*u*m,this._z=c*u*m+d*f*h,this._w=c*u*h-d*f*m;break;case"ZYX":this._x=d*u*h-c*f*m,this._y=c*f*h+d*u*m,this._z=c*u*m-d*f*h,this._w=c*u*h+d*f*m;break;case"YZX":this._x=d*u*h+c*f*m,this._y=c*f*h+d*u*m,this._z=c*u*m-d*f*h,this._w=c*u*h-d*f*m;break;case"XZY":this._x=d*u*h-c*f*m,this._y=c*f*h-d*u*m,this._z=c*u*m+d*f*h,this._w=c*u*h+d*f*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],h=t[10],d=n+o+h;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>h){let f=2*Math.sqrt(1+n-o-h);this._w=(u-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>h){let f=2*Math.sqrt(1+o-n-h);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+u)/f}else{let f=2*Math.sqrt(1+h-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Dt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-n*c,this._z=r*u+a*c+n*l-s*o,this._w=a*u-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let f=1-t;return this._w=f*a+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),u=Math.atan2(c,o),h=Math.sin((1-t)*u)/c,d=Math.sin(t*u)/c;return this._w=a*h+this._w*d,this._x=n*h+this._x*d,this._y=s*h+this._y*d,this._z=r*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Au.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Au.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),u=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+l*c+a*h-o*u,this.y=n+l*u+o*c-r*h,this.z=s+l*h+r*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Zo.copy(this).projectOnVector(e),this.sub(Zo)}reflect(e){return this.sub(Zo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Dt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Zo=new O,Au=new Ht,Zt=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Sn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Sn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Sn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Sn):Sn.fromBufferAttribute(r,a),Sn.applyMatrix4(e.matrixWorld),this.expandByPoint(Sn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Qr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Qr.copy(n.boundingBox)),Qr.applyMatrix4(e.matrixWorld),this.union(Qr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Sn),Sn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Js),ea.subVectors(this.max,Js),cs.subVectors(e.a,Js),hs.subVectors(e.b,Js),us.subVectors(e.c,Js),mi.subVectors(hs,cs),gi.subVectors(us,hs),Oi.subVectors(cs,us);let t=[0,-mi.z,mi.y,0,-gi.z,gi.y,0,-Oi.z,Oi.y,mi.z,0,-mi.x,gi.z,0,-gi.x,Oi.z,0,-Oi.x,-mi.y,mi.x,0,-gi.y,gi.x,0,-Oi.y,Oi.x,0];return!jo(t,cs,hs,us,ea)||(t=[1,0,0,0,1,0,0,0,1],!jo(t,cs,hs,us,ea))?!1:(ta.crossVectors(mi,gi),t=[ta.x,ta.y,ta.z],jo(t,cs,hs,us,ea))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Sn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Sn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Yn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Yn=[new O,new O,new O,new O,new O,new O,new O,new O],Sn=new O,Qr=new Zt,cs=new O,hs=new O,us=new O,mi=new O,gi=new O,Oi=new O,Js=new O,ea=new O,ta=new O,Ui=new O;function jo(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ui.fromArray(i,r);let o=s.x*Math.abs(Ui.x)+s.y*Math.abs(Ui.y)+s.z*Math.abs(Ui.z),l=e.dot(Ui),c=t.dot(Ui),u=n.dot(Ui);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var sm=new Zt,Qs=new O,Jo=new O,ln=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):sm.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Qs.subVectors(e,this.center);let t=Qs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Qs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Jo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Qs.copy(e.center).add(Jo)),this.expandByPoint(Qs.copy(e.center).sub(Jo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},qn=new O,Qo=new O,na=new O,_i=new O,el=new O,ia=new O,tl=new O,ri=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,qn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=qn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(qn.copy(this.origin).addScaledVector(this.direction,t),qn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Qo.copy(e).add(t).multiplyScalar(.5),na.copy(t).sub(e).normalize(),_i.copy(this.origin).sub(Qo);let r=e.distanceTo(t)*.5,a=-this.direction.dot(na),o=_i.dot(this.direction),l=-_i.dot(na),c=_i.lengthSq(),u=Math.abs(1-a*a),h,d,f,m;if(u>0)if(h=a*l-o,d=a*o-l,m=r*u,h>=0)if(d>=-m)if(d<=m){let y=1/u;h*=y,d*=y,f=h*(h+a*d+2*o)+d*(a*h+d+2*l)+c}else d=r,h=Math.max(0,-(a*d+o)),f=-h*h+d*(d+2*l)+c;else d=-r,h=Math.max(0,-(a*d+o)),f=-h*h+d*(d+2*l)+c;else d<=-m?(h=Math.max(0,-(-a*r+o)),d=h>0?-r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c):d<=m?(h=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(h=Math.max(0,-(a*r+o)),d=h>0?r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c);else d=a>0?-r:r,h=Math.max(0,-(a*d+o)),f=-h*h+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Qo).addScaledVector(na,d),f}intersectSphere(e,t){qn.subVectors(e.center,this.origin);let n=qn.dot(this.direction),s=qn.dot(qn)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),u>=0?(r=(e.min.y-d.y)*u,a=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,a=(e.min.y-d.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-d.z)*h,l=(e.max.z-d.z)*h):(o=(e.max.z-d.z)*h,l=(e.min.z-d.z)*h),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,qn)!==null}intersectTriangle(e,t,n,s,r){el.subVectors(t,e),ia.subVectors(n,e),tl.crossVectors(el,ia);let a=this.direction.dot(tl),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;_i.subVectors(this.origin,e);let l=o*this.direction.dot(ia.crossVectors(_i,ia));if(l<0)return null;let c=o*this.direction.dot(el.cross(_i));if(c<0||l+c>a)return null;let u=-o*_i.dot(tl);return u<0?null:this.at(u/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},We=class i{constructor(e,t,n,s,r,a,o,l,c,u,h,d,f,m,y,_){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,u,h,d,f,m,y,_)}set(e,t,n,s,r,a,o,l,c,u,h,d,f,m,y,_){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=u,p[10]=h,p[14]=d,p[3]=f,p[7]=m,p[11]=y,p[15]=_,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/ds.setFromMatrixColumn(e,0).length(),r=1/ds.setFromMatrixColumn(e,1).length(),a=1/ds.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let d=a*u,f=a*h,m=o*u,y=o*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=f+m*c,t[5]=d-y*c,t[9]=-o*l,t[2]=y-d*c,t[6]=m+f*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*u,f=l*h,m=c*u,y=c*h;t[0]=d+y*o,t[4]=m*o-f,t[8]=a*c,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=f*o-m,t[6]=y+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*u,f=l*h,m=c*u,y=c*h;t[0]=d-y*o,t[4]=-a*h,t[8]=m+f*o,t[1]=f+m*o,t[5]=a*u,t[9]=y-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*u,f=a*h,m=o*u,y=o*h;t[0]=l*u,t[4]=m*c-f,t[8]=d*c+y,t[1]=l*h,t[5]=y*c+d,t[9]=f*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,f=a*c,m=o*l,y=o*c;t[0]=l*u,t[4]=y-d*h,t[8]=m*h+f,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=f*h+m,t[10]=d-y*h}else if(e.order==="XZY"){let d=a*l,f=a*c,m=o*l,y=o*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=d*h+y,t[5]=a*u,t[9]=f*h-m,t[2]=m*h-f,t[6]=o*u,t[10]=y*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(rm,e,am)}lookAt(e,t,n){let s=this.elements;return rn.subVectors(e,t),rn.lengthSq()===0&&(rn.z=1),rn.normalize(),yi.crossVectors(n,rn),yi.lengthSq()===0&&(Math.abs(n.z)===1?rn.x+=1e-4:rn.z+=1e-4,rn.normalize(),yi.crossVectors(n,rn)),yi.normalize(),sa.crossVectors(rn,yi),s[0]=yi.x,s[4]=sa.x,s[8]=rn.x,s[1]=yi.y,s[5]=sa.y,s[9]=rn.y,s[2]=yi.z,s[6]=sa.z,s[10]=rn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],u=n[1],h=n[5],d=n[9],f=n[13],m=n[2],y=n[6],_=n[10],p=n[14],x=n[3],b=n[7],g=n[11],S=n[15],w=s[0],A=s[4],L=s[8],v=s[12],M=s[1],P=s[5],U=s[9],N=s[13],D=s[2],I=s[6],F=s[10],$=s[14],G=s[3],ae=s[7],ce=s[11],fe=s[15];return r[0]=a*w+o*M+l*D+c*G,r[4]=a*A+o*P+l*I+c*ae,r[8]=a*L+o*U+l*F+c*ce,r[12]=a*v+o*N+l*$+c*fe,r[1]=u*w+h*M+d*D+f*G,r[5]=u*A+h*P+d*I+f*ae,r[9]=u*L+h*U+d*F+f*ce,r[13]=u*v+h*N+d*$+f*fe,r[2]=m*w+y*M+_*D+p*G,r[6]=m*A+y*P+_*I+p*ae,r[10]=m*L+y*U+_*F+p*ce,r[14]=m*v+y*N+_*$+p*fe,r[3]=x*w+b*M+g*D+S*G,r[7]=x*A+b*P+g*I+S*ae,r[11]=x*L+b*U+g*F+S*ce,r[15]=x*v+b*N+g*$+S*fe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],h=e[6],d=e[10],f=e[14],m=e[3],y=e[7],_=e[11],p=e[15];return m*(+r*l*h-s*c*h-r*o*d+n*c*d+s*o*f-n*l*f)+y*(+t*l*f-t*c*d+r*a*d-s*a*f+s*c*u-r*l*u)+_*(+t*c*h-t*o*f-r*a*h+n*a*f+r*o*u-n*c*u)+p*(-s*o*u-t*l*h+t*o*d+s*a*h-n*a*d+n*l*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=e[9],d=e[10],f=e[11],m=e[12],y=e[13],_=e[14],p=e[15],x=h*_*c-y*d*c+y*l*f-o*_*f-h*l*p+o*d*p,b=m*d*c-u*_*c-m*l*f+a*_*f+u*l*p-a*d*p,g=u*y*c-m*h*c+m*o*f-a*y*f-u*o*p+a*h*p,S=m*h*l-u*y*l-m*o*d+a*y*d+u*o*_-a*h*_,w=t*x+n*b+s*g+r*S;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/w;return e[0]=x*A,e[1]=(y*d*r-h*_*r-y*s*f+n*_*f+h*s*p-n*d*p)*A,e[2]=(o*_*r-y*l*r+y*s*c-n*_*c-o*s*p+n*l*p)*A,e[3]=(h*l*r-o*d*r-h*s*c+n*d*c+o*s*f-n*l*f)*A,e[4]=b*A,e[5]=(u*_*r-m*d*r+m*s*f-t*_*f-u*s*p+t*d*p)*A,e[6]=(m*l*r-a*_*r-m*s*c+t*_*c+a*s*p-t*l*p)*A,e[7]=(a*d*r-u*l*r+u*s*c-t*d*c-a*s*f+t*l*f)*A,e[8]=g*A,e[9]=(m*h*r-u*y*r-m*n*f+t*y*f+u*n*p-t*h*p)*A,e[10]=(a*y*r-m*o*r+m*n*c-t*y*c-a*n*p+t*o*p)*A,e[11]=(u*o*r-a*h*r-u*n*c+t*h*c+a*n*f-t*o*f)*A,e[12]=S*A,e[13]=(u*y*s-m*h*s+m*n*d-t*y*d-u*n*_+t*h*_)*A,e[14]=(m*o*s-a*y*s-m*n*l+t*y*l+a*n*_-t*o*_)*A,e[15]=(a*h*s-u*o*s+u*n*l-t*h*l-a*n*d+t*o*d)*A,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,u=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+n,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,u=a+a,h=o+o,d=r*c,f=r*u,m=r*h,y=a*u,_=a*h,p=o*h,x=l*c,b=l*u,g=l*h,S=n.x,w=n.y,A=n.z;return s[0]=(1-(y+p))*S,s[1]=(f+g)*S,s[2]=(m-b)*S,s[3]=0,s[4]=(f-g)*w,s[5]=(1-(d+p))*w,s[6]=(_+x)*w,s[7]=0,s[8]=(m+b)*A,s[9]=(_-x)*A,s[10]=(1-(d+y))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=ds.set(s[0],s[1],s[2]).length(),a=ds.set(s[4],s[5],s[6]).length(),o=ds.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],wn.copy(this);let c=1/r,u=1/a,h=1/o;return wn.elements[0]*=c,wn.elements[1]*=c,wn.elements[2]*=c,wn.elements[4]*=u,wn.elements[5]*=u,wn.elements[6]*=u,wn.elements[8]*=h,wn.elements[9]*=h,wn.elements[10]*=h,t.setFromRotationMatrix(wn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=ti){let l=this.elements,c=2*r/(t-e),u=2*r/(n-s),h=(t+e)/(t-e),d=(n+s)/(n-s),f,m;if(o===ti)f=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===Oa)f=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=ti){let l=this.elements,c=1/(t-e),u=1/(n-s),h=1/(a-r),d=(t+e)*c,f=(n+s)*u,m,y;if(o===ti)m=(a+r)*h,y=-2*h;else if(o===Oa)m=r*h,y=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*u,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=y,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ds=new O,wn=new We,rm=new O(0,0,0),am=new O(1,1,1),yi=new O,sa=new O,rn=new O,Ru=new We,Cu=new Ht,Un=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Dt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Dt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Dt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Dt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Dt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Dt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ru.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ru,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Cu.setFromEuler(this),this.setFromQuaternion(Cu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Un.DEFAULT_ORDER="XYZ";var _r=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},om=0,Pu=new O,fs=new Ht,Kn=new We,ra=new O,er=new O,lm=new O,cm=new Ht,Iu=new O(1,0,0),Lu=new O(0,1,0),Du=new O(0,0,1),Nu={type:"added"},hm={type:"removed"},ps={type:"childadded",child:null},nl={type:"childremoved",child:null},Pt=class i extends On{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:om++}),this.uuid=pn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new O,t=new Un,n=new Ht,s=new O(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new We},normalMatrix:{value:new Ke}}),this.matrix=new We,this.matrixWorld=new We,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new _r,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return fs.setFromAxisAngle(e,t),this.quaternion.multiply(fs),this}rotateOnWorldAxis(e,t){return fs.setFromAxisAngle(e,t),this.quaternion.premultiply(fs),this}rotateX(e){return this.rotateOnAxis(Iu,e)}rotateY(e){return this.rotateOnAxis(Lu,e)}rotateZ(e){return this.rotateOnAxis(Du,e)}translateOnAxis(e,t){return Pu.copy(e).applyQuaternion(this.quaternion),this.position.add(Pu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Iu,e)}translateY(e){return this.translateOnAxis(Lu,e)}translateZ(e){return this.translateOnAxis(Du,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Kn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ra.copy(e):ra.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),er.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Kn.lookAt(er,ra,this.up):Kn.lookAt(ra,er,this.up),this.quaternion.setFromRotationMatrix(Kn),s&&(Kn.extractRotation(s.matrixWorld),fs.setFromRotationMatrix(Kn),this.quaternion.premultiply(fs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Nu),ps.child=e,this.dispatchEvent(ps),ps.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(hm),nl.child=e,this.dispatchEvent(nl),nl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Kn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Kn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Kn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Nu),ps.child=e,this.dispatchEvent(ps),ps.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(er,e,lm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(er,cm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),h=a(e.shapes),d=a(e.skeletons),f=a(e.animations),m=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Pt.DEFAULT_UP=new O(0,1,0);Pt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Tn=new O,Zn=new O,il=new O,jn=new O,ms=new O,gs=new O,Ou=new O,sl=new O,rl=new O,al=new O,ol=new ct,ll=new ct,cl=new ct,Vi=class i{constructor(e=new O,t=new O,n=new O){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Tn.subVectors(e,t),s.cross(Tn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Tn.subVectors(s,t),Zn.subVectors(n,t),il.subVectors(e,t);let a=Tn.dot(Tn),o=Tn.dot(Zn),l=Tn.dot(il),c=Zn.dot(Zn),u=Zn.dot(il),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;let d=1/h,f=(c*l-o*u)*d,m=(a*u-o*l)*d;return r.set(1-f-m,m,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,jn)===null?!1:jn.x>=0&&jn.y>=0&&jn.x+jn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,jn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,jn.x),l.addScaledVector(a,jn.y),l.addScaledVector(o,jn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return ol.setScalar(0),ll.setScalar(0),cl.setScalar(0),ol.fromBufferAttribute(e,t),ll.fromBufferAttribute(e,n),cl.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(ol,r.x),a.addScaledVector(ll,r.y),a.addScaledVector(cl,r.z),a}static isFrontFacing(e,t,n,s){return Tn.subVectors(n,t),Zn.subVectors(e,t),Tn.cross(Zn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Tn.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),Tn.cross(Zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;ms.subVectors(s,n),gs.subVectors(r,n),sl.subVectors(e,n);let l=ms.dot(sl),c=gs.dot(sl);if(l<=0&&c<=0)return t.copy(n);rl.subVectors(e,s);let u=ms.dot(rl),h=gs.dot(rl);if(u>=0&&h<=u)return t.copy(s);let d=l*h-u*c;if(d<=0&&l>=0&&u<=0)return a=l/(l-u),t.copy(n).addScaledVector(ms,a);al.subVectors(e,r);let f=ms.dot(al),m=gs.dot(al);if(m>=0&&f<=m)return t.copy(r);let y=f*c-l*m;if(y<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(n).addScaledVector(gs,o);let _=u*m-f*h;if(_<=0&&h-u>=0&&f-m>=0)return Ou.subVectors(r,s),o=(h-u)/(h-u+(f-m)),t.copy(s).addScaledVector(Ou,o);let p=1/(_+y+d);return a=y*p,o=d*p,t.copy(n).addScaledVector(ms,a).addScaledVector(gs,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},jd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},xi={h:0,s:0,l:0},aa={h:0,s:0,l:0};function hl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var He=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Tt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,it.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=it.workingColorSpace){return this.r=e,this.g=t,this.b=n,it.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=it.workingColorSpace){if(e=oh(e,1),t=Dt(t,0,1),n=Dt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=hl(a,r,e+1/3),this.g=hl(a,r,e),this.b=hl(a,r,e-1/3)}return it.toWorkingColorSpace(this,s),this}setStyle(e,t=Tt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Tt){let n=jd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ni(e.r),this.g=ni(e.g),this.b=ni(e.b),this}copyLinearToSRGB(e){return this.r=Cs(e.r),this.g=Cs(e.g),this.b=Cs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Tt){return it.fromWorkingColorSpace(Xt.copy(this),e),Math.round(Dt(Xt.r*255,0,255))*65536+Math.round(Dt(Xt.g*255,0,255))*256+Math.round(Dt(Xt.b*255,0,255))}getHexString(e=Tt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=it.workingColorSpace){it.fromWorkingColorSpace(Xt.copy(this),t);let n=Xt.r,s=Xt.g,r=Xt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,u=(o+a)/2;if(o===a)l=0,c=0;else{let h=a-o;switch(c=u<=.5?h/(a+o):h/(2-a-o),a){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=it.workingColorSpace){return it.fromWorkingColorSpace(Xt.copy(this),t),e.r=Xt.r,e.g=Xt.g,e.b=Xt.b,e}getStyle(e=Tt){it.fromWorkingColorSpace(Xt.copy(this),e);let t=Xt.r,n=Xt.g,s=Xt.b;return e!==Tt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(xi),this.setHSL(xi.h+e,xi.s+t,xi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(xi),e.getHSL(aa);let n=hr(xi.h,aa.h,t),s=hr(xi.s,aa.s,t),r=hr(xi.l,aa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Xt=new He;He.NAMES=jd;var um=0,cn=class extends On{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:um++}),this.uuid=pn(),this.name="",this.blending=As,this.side=mn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rl,this.blendDst=Cl,this.blendEquation=zi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new He(0,0,0),this.blendAlpha=0,this.depthFunc=Is,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=yu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=os,this.stencilZFail=os,this.stencilZPass=os,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==As&&(n.blending=this.blending),this.side!==mn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Rl&&(n.blendSrc=this.blendSrc),this.blendDst!==Cl&&(n.blendDst=this.blendDst),this.blendEquation!==zi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Is&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==yu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==os&&(n.stencilFail=this.stencilFail),this.stencilZFail!==os&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==os&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},bt=class extends cn{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new He(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Un,this.combine=Ud,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Lt=new O,oa=new he,vt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=uc,this.updateRanges=[],this.gpuType=An,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)oa.fromBufferAttribute(this,t),oa.applyMatrix3(e),this.setXY(t,oa.x,oa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Lt.fromBufferAttribute(this,t),Lt.applyMatrix3(e),this.setXYZ(t,Lt.x,Lt.y,Lt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Lt.fromBufferAttribute(this,t),Lt.applyMatrix4(e),this.setXYZ(t,Lt.x,Lt.y,Lt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Lt.fromBufferAttribute(this,t),Lt.applyNormalMatrix(e),this.setXYZ(t,Lt.x,Lt.y,Lt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Lt.fromBufferAttribute(this,t),Lt.transformDirection(e),this.setXYZ(t,Lt.x,Lt.y,Lt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=En(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ft(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=En(t,this.array)),t}setX(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=En(t,this.array)),t}setY(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=En(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=En(t,this.array)),t}setW(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),s=ft(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),s=ft(s,this.array),r=ft(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==uc&&(e.usage=this.usage),e}};var ka=class extends vt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ba=class extends vt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var st=class extends vt{constructor(e,t,n){super(new Float32Array(e),t,n)}},dm=0,dn=new We,ul=new Pt,_s=new O,an=new Zt,tr=new Zt,Bt=new O,Mt=class i extends On{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:dm++}),this.uuid=pn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Zd(e)?Ba:ka)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ke().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return dn.makeRotationFromQuaternion(e),this.applyMatrix4(dn),this}rotateX(e){return dn.makeRotationX(e),this.applyMatrix4(dn),this}rotateY(e){return dn.makeRotationY(e),this.applyMatrix4(dn),this}rotateZ(e){return dn.makeRotationZ(e),this.applyMatrix4(dn),this}translate(e,t,n){return dn.makeTranslation(e,t,n),this.applyMatrix4(dn),this}scale(e,t,n){return dn.makeScale(e,t,n),this.applyMatrix4(dn),this}lookAt(e){return ul.lookAt(e),ul.updateMatrix(),this.applyMatrix4(ul.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(_s).negate(),this.translate(_s.x,_s.y,_s.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new st(n,3))}else{for(let n=0,s=t.count;n<s;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Zt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];an.setFromBufferAttribute(r),this.morphTargetsRelative?(Bt.addVectors(this.boundingBox.min,an.min),this.boundingBox.expandByPoint(Bt),Bt.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(Bt)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ln);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let n=this.boundingSphere.center;if(an.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];tr.setFromBufferAttribute(o),this.morphTargetsRelative?(Bt.addVectors(an.min,tr.min),an.expandByPoint(Bt),Bt.addVectors(an.max,tr.max),an.expandByPoint(Bt)):(an.expandByPoint(tr.min),an.expandByPoint(tr.max))}an.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Bt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Bt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Bt.fromBufferAttribute(o,c),l&&(_s.fromBufferAttribute(e,c),Bt.add(_s)),s=Math.max(s,n.distanceToSquared(Bt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new vt(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let L=0;L<n.count;L++)o[L]=new O,l[L]=new O;let c=new O,u=new O,h=new O,d=new he,f=new he,m=new he,y=new O,_=new O;function p(L,v,M){c.fromBufferAttribute(n,L),u.fromBufferAttribute(n,v),h.fromBufferAttribute(n,M),d.fromBufferAttribute(r,L),f.fromBufferAttribute(r,v),m.fromBufferAttribute(r,M),u.sub(c),h.sub(c),f.sub(d),m.sub(d);let P=1/(f.x*m.y-m.x*f.y);isFinite(P)&&(y.copy(u).multiplyScalar(m.y).addScaledVector(h,-f.y).multiplyScalar(P),_.copy(h).multiplyScalar(f.x).addScaledVector(u,-m.x).multiplyScalar(P),o[L].add(y),o[v].add(y),o[M].add(y),l[L].add(_),l[v].add(_),l[M].add(_))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let L=0,v=x.length;L<v;++L){let M=x[L],P=M.start,U=M.count;for(let N=P,D=P+U;N<D;N+=3)p(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let b=new O,g=new O,S=new O,w=new O;function A(L){S.fromBufferAttribute(s,L),w.copy(S);let v=o[L];b.copy(v),b.sub(S.multiplyScalar(S.dot(v))).normalize(),g.crossVectors(w,v);let P=g.dot(l[L])<0?-1:1;a.setXYZW(L,b.x,b.y,b.z,P)}for(let L=0,v=x.length;L<v;++L){let M=x[L],P=M.start,U=M.count;for(let N=P,D=P+U;N<D;N+=3)A(e.getX(N+0)),A(e.getX(N+1)),A(e.getX(N+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new vt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new O,r=new O,a=new O,o=new O,l=new O,c=new O,u=new O,h=new O;if(e)for(let d=0,f=e.count;d<f;d+=3){let m=e.getX(d+0),y=e.getX(d+1),_=e.getX(d+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,y),a.fromBufferAttribute(t,_),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,_),o.add(u),l.add(u),c.add(u),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(_,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Bt.fromBufferAttribute(e,t),Bt.normalize(),e.setXYZ(t,Bt.x,Bt.y,Bt.z)}toNonIndexed(){function e(o,l){let c=o.array,u=o.itemSize,h=o.normalized,d=new c.constructor(l.length*u),f=0,m=0;for(let y=0,_=l.length;y<_;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*u;for(let p=0;p<u;p++)d[m++]=c[f++]}return new vt(d,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let u=0,h=c.length;u<h;u++){let d=c[u],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){let f=c[h];u.push(f.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(t))}let r=e.morphAttributes;for(let c in r){let u=[],h=r[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,u=a.length;c<u;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Uu=new We,Fi=new ri,la=new ln,Fu=new O,ca=new O,ha=new O,ua=new O,dl=new O,da=new O,ku=new O,fa=new O,Fe=class extends Pt{constructor(e=new Mt,t=new bt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){da.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=o[l],h=r[l];u!==0&&(dl.fromBufferAttribute(h,e),a?da.addScaledVector(dl,u):da.addScaledVector(dl.sub(t),u))}t.add(da)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),la.copy(n.boundingSphere),la.applyMatrix4(r),Fi.copy(e.ray).recast(e.near),!(la.containsPoint(Fi.origin)===!1&&(Fi.intersectSphere(la,Fu)===null||Fi.origin.distanceToSquared(Fu)>(e.far-e.near)**2))&&(Uu.copy(r).invert(),Fi.copy(e.ray).applyMatrix4(Uu),!(n.boundingBox!==null&&Fi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Fi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,y=d.length;m<y;m++){let _=d[m],p=a[_.materialIndex],x=Math.max(_.start,f.start),b=Math.min(o.count,Math.min(_.start+_.count,f.start+f.count));for(let g=x,S=b;g<S;g+=3){let w=o.getX(g),A=o.getX(g+1),L=o.getX(g+2);s=pa(this,p,e,n,c,u,h,w,A,L),s&&(s.faceIndex=Math.floor(g/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let _=m,p=y;_<p;_+=3){let x=o.getX(_),b=o.getX(_+1),g=o.getX(_+2);s=pa(this,a,e,n,c,u,h,x,b,g),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,y=d.length;m<y;m++){let _=d[m],p=a[_.materialIndex],x=Math.max(_.start,f.start),b=Math.min(l.count,Math.min(_.start+_.count,f.start+f.count));for(let g=x,S=b;g<S;g+=3){let w=g,A=g+1,L=g+2;s=pa(this,p,e,n,c,u,h,w,A,L),s&&(s.faceIndex=Math.floor(g/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let _=m,p=y;_<p;_+=3){let x=_,b=_+1,g=_+2;s=pa(this,a,e,n,c,u,h,x,b,g),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}}};function fm(i,e,t,n,s,r,a,o){let l;if(e.side===en?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===mn,o),l===null)return null;fa.copy(o),fa.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(fa);return c<t.near||c>t.far?null:{distance:c,point:fa.clone(),object:i}}function pa(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,ca),i.getVertexPosition(l,ha),i.getVertexPosition(c,ua);let u=fm(i,e,t,n,ca,ha,ua,ku);if(u){let h=new O;Vi.getBarycoord(ku,ca,ha,ua,h),s&&(u.uv=Vi.getInterpolatedAttribute(s,o,l,c,h,new he)),r&&(u.uv1=Vi.getInterpolatedAttribute(r,o,l,c,h,new he)),a&&(u.normal=Vi.getInterpolatedAttribute(a,o,l,c,h,new O),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new O,materialIndex:0};Vi.getNormal(ca,ha,ua,d.normal),u.face=d,u.barycoord=h}return u}var tn=class i extends Mt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],u=[],h=[],d=0,f=0;m("z","y","x",-1,-1,n,t,e,a,r,0),m("z","y","x",1,-1,n,t,-e,a,r,1),m("x","z","y",1,1,e,n,t,s,a,2),m("x","z","y",1,-1,e,n,-t,s,a,3),m("x","y","z",1,-1,e,t,n,s,r,4),m("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new st(c,3)),this.setAttribute("normal",new st(u,3)),this.setAttribute("uv",new st(h,2));function m(y,_,p,x,b,g,S,w,A,L,v){let M=g/A,P=S/L,U=g/2,N=S/2,D=w/2,I=A+1,F=L+1,$=0,G=0,ae=new O;for(let ce=0;ce<F;ce++){let fe=ce*P-N;for(let Ie=0;Ie<I;Ie++){let Qe=Ie*M-U;ae[y]=Qe*x,ae[_]=fe*b,ae[p]=D,c.push(ae.x,ae.y,ae.z),ae[y]=0,ae[_]=0,ae[p]=w>0?1:-1,u.push(ae.x,ae.y,ae.z),h.push(Ie/A),h.push(1-ce/L),$+=1}}for(let ce=0;ce<L;ce++)for(let fe=0;fe<A;fe++){let Ie=d+fe+I*ce,Qe=d+fe+I*(ce+1),ee=d+(fe+1)+I*(ce+1),ue=d+(fe+1)+I*ce;l.push(Ie,Qe,ue),l.push(Qe,ee,ue),G+=6}o.addGroup(f,G,v),f+=G,d+=$}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Bs(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Kt(i){let e={};for(let t=0;t<i.length;t++){let n=Bs(i[t]);for(let s in n)e[s]=n[s]}return e}function pm(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Jd(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:it.workingColorSpace}var mm={clone:Bs,merge:Kt},gm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_m=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Fn=class extends cn{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=gm,this.fragmentShader=_m,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Bs(e.uniforms),this.uniformsGroups=pm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Ha=class extends Pt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new We,this.projectionMatrix=new We,this.projectionMatrixInverse=new We,this.coordinateSystem=ti}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},vi=new O,Bu=new he,Hu=new he,Nt=class extends Ha{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ks*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(cr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ks*2*Math.atan(Math.tan(cr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){vi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(vi.x,vi.y).multiplyScalar(-e/vi.z),vi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(vi.x,vi.y).multiplyScalar(-e/vi.z)}getViewSize(e,t){return this.getViewBounds(e,Bu,Hu),t.subVectors(Hu,Bu)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(cr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ys=-90,xs=1,mc=class extends Pt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Nt(ys,xs,e,t);s.layers=this.layers,this.add(s);let r=new Nt(ys,xs,e,t);r.layers=this.layers,this.add(r);let a=new Nt(ys,xs,e,t);a.layers=this.layers,this.add(a);let o=new Nt(ys,xs,e,t);o.layers=this.layers,this.add(o);let l=new Nt(ys,xs,e,t);l.layers=this.layers,this.add(l);let c=new Nt(ys,xs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===ti)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Oa)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=y,e.setRenderTarget(n,5,s),e.render(t,u),e.setRenderTarget(h,d,f),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},Ga=class extends Gt{constructor(e,t,n,s,r,a,o,l,c,u){e=e!==void 0?e:[],t=t!==void 0?t:Ls,super(e,t,n,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},gc=class extends si{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ga(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Qt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new tn(5,5,5),r=new Fn({name:"CubemapFromEquirect",uniforms:Bs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:en,blending:Si});r.uniforms.tEquirect.value=t;let a=new Fe(s,r),o=t.minFilter;return t.minFilter===Nn&&(t.minFilter=Qt),new mc(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,s){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},fl=new O,ym=new O,xm=new Ke,on=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=fl.subVectors(n,t).cross(ym.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(fl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||xm.getNormalMatrix(e),s=this.coplanarPoint(fl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ki=new ln,ma=new O,yr=class{constructor(e=new on,t=new on,n=new on,s=new on,r=new on,a=new on){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ti){let n=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],u=s[5],h=s[6],d=s[7],f=s[8],m=s[9],y=s[10],_=s[11],p=s[12],x=s[13],b=s[14],g=s[15];if(n[0].setComponents(l-r,d-c,_-f,g-p).normalize(),n[1].setComponents(l+r,d+c,_+f,g+p).normalize(),n[2].setComponents(l+a,d+u,_+m,g+x).normalize(),n[3].setComponents(l-a,d-u,_-m,g-x).normalize(),n[4].setComponents(l-o,d-h,_-y,g-b).normalize(),t===ti)n[5].setComponents(l+o,d+h,_+y,g+b).normalize();else if(t===Oa)n[5].setComponents(o,h,y,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ki.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ki.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ki)}intersectsSprite(e){return ki.center.set(0,0,0),ki.radius=.7071067811865476,ki.applyMatrix4(e.matrixWorld),this.intersectsSphere(ki)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(ma.x=s.normal.x>0?e.max.x:e.min.x,ma.y=s.normal.y>0?e.max.y:e.min.y,ma.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ma)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Qd(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function vm(i){let e=new WeakMap;function t(o,l){let c=o.array,u=o.usage,h=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,u),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,l,c){let u=l.array,h=l.updateRanges;if(i.bindBuffer(c,o),h.length===0)i.bufferSubData(c,0,u);else{h.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<h.length;f++){let m=h[d],y=h[f];y.start<=m.start+m.count+1?m.count=Math.max(m.count,y.start+y.count-m.start):(++d,h[d]=y)}h.length=d+1;for(let f=0,m=h.length;f<m;f++){let y=h[f];i.bufferSubData(c,y.start*u.BYTES_PER_ELEMENT,u,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Rn=class i extends Mt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,u=l+1,h=e/o,d=t/l,f=[],m=[],y=[],_=[];for(let p=0;p<u;p++){let x=p*d-a;for(let b=0;b<c;b++){let g=b*h-r;m.push(g,-x,0),y.push(0,0,1),_.push(b/o),_.push(1-p/l)}}for(let p=0;p<l;p++)for(let x=0;x<o;x++){let b=x+c*p,g=x+c*(p+1),S=x+1+c*(p+1),w=x+1+c*p;f.push(b,g,w),f.push(g,S,w)}this.setIndex(f),this.setAttribute("position",new st(m,3)),this.setAttribute("normal",new st(y,3)),this.setAttribute("uv",new st(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},bm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Mm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Sm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,wm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Em=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Am=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Rm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Pm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Im=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Lm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Dm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Nm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Om=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Um=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Fm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,km=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Bm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Gm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,zm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Vm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Wm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Xm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,$m=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Ym=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,qm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Km=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,jm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Jm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Qm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,e0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,t0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,n0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,i0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,s0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,r0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,a0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,o0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,l0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,c0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,h0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,u0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,d0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,f0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,p0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,m0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,g0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,y0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,x0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,v0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,b0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,M0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,S0=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,w0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,T0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,E0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,A0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,R0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,C0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,P0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,I0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,L0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,D0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,N0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,O0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,U0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,F0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,k0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,B0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,H0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,G0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,z0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,V0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,W0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,X0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,$0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Y0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,q0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,K0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Z0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,j0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,J0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Q0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,eg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ng=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,ig=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,sg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,rg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ag=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,og=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,lg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,hg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ug=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,fg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,pg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,mg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,gg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_g=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,xg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,vg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,bg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Sg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Eg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ag=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Rg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Cg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Pg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ig=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Dg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ng=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Og=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ug=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Fg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Bg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Gg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,zg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Xg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$g=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Kg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Zg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Jg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Je={alphahash_fragment:bm,alphahash_pars_fragment:Mm,alphamap_fragment:Sm,alphamap_pars_fragment:wm,alphatest_fragment:Tm,alphatest_pars_fragment:Em,aomap_fragment:Am,aomap_pars_fragment:Rm,batching_pars_vertex:Cm,batching_vertex:Pm,begin_vertex:Im,beginnormal_vertex:Lm,bsdfs:Dm,iridescence_fragment:Nm,bumpmap_pars_fragment:Om,clipping_planes_fragment:Um,clipping_planes_pars_fragment:Fm,clipping_planes_pars_vertex:km,clipping_planes_vertex:Bm,color_fragment:Hm,color_pars_fragment:Gm,color_pars_vertex:zm,color_vertex:Vm,common:Wm,cube_uv_reflection_fragment:Xm,defaultnormal_vertex:$m,displacementmap_pars_vertex:Ym,displacementmap_vertex:qm,emissivemap_fragment:Km,emissivemap_pars_fragment:Zm,colorspace_fragment:jm,colorspace_pars_fragment:Jm,envmap_fragment:Qm,envmap_common_pars_fragment:e0,envmap_pars_fragment:t0,envmap_pars_vertex:n0,envmap_physical_pars_fragment:f0,envmap_vertex:i0,fog_vertex:s0,fog_pars_vertex:r0,fog_fragment:a0,fog_pars_fragment:o0,gradientmap_pars_fragment:l0,lightmap_pars_fragment:c0,lights_lambert_fragment:h0,lights_lambert_pars_fragment:u0,lights_pars_begin:d0,lights_toon_fragment:p0,lights_toon_pars_fragment:m0,lights_phong_fragment:g0,lights_phong_pars_fragment:_0,lights_physical_fragment:y0,lights_physical_pars_fragment:x0,lights_fragment_begin:v0,lights_fragment_maps:b0,lights_fragment_end:M0,logdepthbuf_fragment:S0,logdepthbuf_pars_fragment:w0,logdepthbuf_pars_vertex:T0,logdepthbuf_vertex:E0,map_fragment:A0,map_pars_fragment:R0,map_particle_fragment:C0,map_particle_pars_fragment:P0,metalnessmap_fragment:I0,metalnessmap_pars_fragment:L0,morphinstance_vertex:D0,morphcolor_vertex:N0,morphnormal_vertex:O0,morphtarget_pars_vertex:U0,morphtarget_vertex:F0,normal_fragment_begin:k0,normal_fragment_maps:B0,normal_pars_fragment:H0,normal_pars_vertex:G0,normal_vertex:z0,normalmap_pars_fragment:V0,clearcoat_normal_fragment_begin:W0,clearcoat_normal_fragment_maps:X0,clearcoat_pars_fragment:$0,iridescence_pars_fragment:Y0,opaque_fragment:q0,packing:K0,premultiplied_alpha_fragment:Z0,project_vertex:j0,dithering_fragment:J0,dithering_pars_fragment:Q0,roughnessmap_fragment:eg,roughnessmap_pars_fragment:tg,shadowmap_pars_fragment:ng,shadowmap_pars_vertex:ig,shadowmap_vertex:sg,shadowmask_pars_fragment:rg,skinbase_vertex:ag,skinning_pars_vertex:og,skinning_vertex:lg,skinnormal_vertex:cg,specularmap_fragment:hg,specularmap_pars_fragment:ug,tonemapping_fragment:dg,tonemapping_pars_fragment:fg,transmission_fragment:pg,transmission_pars_fragment:mg,uv_pars_fragment:gg,uv_pars_vertex:_g,uv_vertex:yg,worldpos_vertex:xg,background_vert:vg,background_frag:bg,backgroundCube_vert:Mg,backgroundCube_frag:Sg,cube_vert:wg,cube_frag:Tg,depth_vert:Eg,depth_frag:Ag,distanceRGBA_vert:Rg,distanceRGBA_frag:Cg,equirect_vert:Pg,equirect_frag:Ig,linedashed_vert:Lg,linedashed_frag:Dg,meshbasic_vert:Ng,meshbasic_frag:Og,meshlambert_vert:Ug,meshlambert_frag:Fg,meshmatcap_vert:kg,meshmatcap_frag:Bg,meshnormal_vert:Hg,meshnormal_frag:Gg,meshphong_vert:zg,meshphong_frag:Vg,meshphysical_vert:Wg,meshphysical_frag:Xg,meshtoon_vert:$g,meshtoon_frag:Yg,points_vert:qg,points_frag:Kg,shadow_vert:Zg,shadow_frag:jg,sprite_vert:Jg,sprite_frag:Qg},xe={common:{diffuse:{value:new He(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new he(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new He(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new He(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new He(16777215)},opacity:{value:1},center:{value:new he(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},Dn={basic:{uniforms:Kt([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:Je.meshbasic_vert,fragmentShader:Je.meshbasic_frag},lambert:{uniforms:Kt([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new He(0)}}]),vertexShader:Je.meshlambert_vert,fragmentShader:Je.meshlambert_frag},phong:{uniforms:Kt([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new He(0)},specular:{value:new He(1118481)},shininess:{value:30}}]),vertexShader:Je.meshphong_vert,fragmentShader:Je.meshphong_frag},standard:{uniforms:Kt([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new He(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Je.meshphysical_vert,fragmentShader:Je.meshphysical_frag},toon:{uniforms:Kt([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new He(0)}}]),vertexShader:Je.meshtoon_vert,fragmentShader:Je.meshtoon_frag},matcap:{uniforms:Kt([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:Je.meshmatcap_vert,fragmentShader:Je.meshmatcap_frag},points:{uniforms:Kt([xe.points,xe.fog]),vertexShader:Je.points_vert,fragmentShader:Je.points_frag},dashed:{uniforms:Kt([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Je.linedashed_vert,fragmentShader:Je.linedashed_frag},depth:{uniforms:Kt([xe.common,xe.displacementmap]),vertexShader:Je.depth_vert,fragmentShader:Je.depth_frag},normal:{uniforms:Kt([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:Je.meshnormal_vert,fragmentShader:Je.meshnormal_frag},sprite:{uniforms:Kt([xe.sprite,xe.fog]),vertexShader:Je.sprite_vert,fragmentShader:Je.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Je.background_vert,fragmentShader:Je.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:Je.backgroundCube_vert,fragmentShader:Je.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Je.cube_vert,fragmentShader:Je.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Je.equirect_vert,fragmentShader:Je.equirect_frag},distanceRGBA:{uniforms:Kt([xe.common,xe.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Je.distanceRGBA_vert,fragmentShader:Je.distanceRGBA_frag},shadow:{uniforms:Kt([xe.lights,xe.fog,{color:{value:new He(0)},opacity:{value:1}}]),vertexShader:Je.shadow_vert,fragmentShader:Je.shadow_frag}};Dn.physical={uniforms:Kt([Dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new he(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new He(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new he},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new He(0)},specularColor:{value:new He(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new he},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:Je.meshphysical_vert,fragmentShader:Je.meshphysical_frag};var ga={r:0,b:0,g:0},Bi=new Un,e_=new We;function t_(i,e,t,n,s,r,a){let o=new He(0),l=r===!0?0:1,c,u,h=null,d=0,f=null;function m(x){let b=x.isScene===!0?x.background:null;return b&&b.isTexture&&(b=(x.backgroundBlurriness>0?t:e).get(b)),b}function y(x){let b=!1,g=m(x);g===null?p(o,l):g&&g.isColor&&(p(g,1),b=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?n.buffers.color.setClear(0,0,0,1,a):S==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||b)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function _(x,b){let g=m(b);g&&(g.isCubeTexture||g.mapping===vo)?(u===void 0&&(u=new Fe(new tn(1,1,1),new Fn({name:"BackgroundCubeMaterial",uniforms:Bs(Dn.backgroundCube.uniforms),vertexShader:Dn.backgroundCube.vertexShader,fragmentShader:Dn.backgroundCube.fragmentShader,side:en,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(S,w,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),Bi.copy(b.backgroundRotation),Bi.x*=-1,Bi.y*=-1,Bi.z*=-1,g.isCubeTexture&&g.isRenderTargetTexture===!1&&(Bi.y*=-1,Bi.z*=-1),u.material.uniforms.envMap.value=g,u.material.uniforms.flipEnvMap.value=g.isCubeTexture&&g.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(e_.makeRotationFromEuler(Bi)),u.material.toneMapped=it.getTransfer(g.colorSpace)!==mt,(h!==g||d!==g.version||f!==i.toneMapping)&&(u.material.needsUpdate=!0,h=g,d=g.version,f=i.toneMapping),u.layers.enableAll(),x.unshift(u,u.geometry,u.material,0,0,null)):g&&g.isTexture&&(c===void 0&&(c=new Fe(new Rn(2,2),new Fn({name:"BackgroundMaterial",uniforms:Bs(Dn.background.uniforms),vertexShader:Dn.background.vertexShader,fragmentShader:Dn.background.fragmentShader,side:mn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=g,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=it.getTransfer(g.colorSpace)!==mt,g.matrixAutoUpdate===!0&&g.updateMatrix(),c.material.uniforms.uvTransform.value.copy(g.matrix),(h!==g||d!==g.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=g,d=g.version,f=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function p(x,b){x.getRGB(ga,Jd(i)),n.buffers.color.setClear(ga.r,ga.g,ga.b,b,a)}return{getClearColor:function(){return o},setClearColor:function(x,b=1){o.set(x),l=b,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,p(o,l)},render:y,addToRenderList:_}}function n_(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(M,P,U,N,D){let I=!1,F=h(N,U,P);r!==F&&(r=F,c(r.object)),I=f(M,N,U,D),I&&m(M,N,U,D),D!==null&&e.update(D,i.ELEMENT_ARRAY_BUFFER),(I||a)&&(a=!1,g(M,P,U,N),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(D).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function u(M){return i.deleteVertexArray(M)}function h(M,P,U){let N=U.wireframe===!0,D=n[M.id];D===void 0&&(D={},n[M.id]=D);let I=D[P.id];I===void 0&&(I={},D[P.id]=I);let F=I[N];return F===void 0&&(F=d(l()),I[N]=F),F}function d(M){let P=[],U=[],N=[];for(let D=0;D<t;D++)P[D]=0,U[D]=0,N[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:U,attributeDivisors:N,object:M,attributes:{},index:null}}function f(M,P,U,N){let D=r.attributes,I=P.attributes,F=0,$=U.getAttributes();for(let G in $)if($[G].location>=0){let ce=D[G],fe=I[G];if(fe===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(fe=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(fe=M.instanceColor)),ce===void 0||ce.attribute!==fe||fe&&ce.data!==fe.data)return!0;F++}return r.attributesNum!==F||r.index!==N}function m(M,P,U,N){let D={},I=P.attributes,F=0,$=U.getAttributes();for(let G in $)if($[G].location>=0){let ce=I[G];ce===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(ce=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(ce=M.instanceColor));let fe={};fe.attribute=ce,ce&&ce.data&&(fe.data=ce.data),D[G]=fe,F++}r.attributes=D,r.attributesNum=F,r.index=N}function y(){let M=r.newAttributes;for(let P=0,U=M.length;P<U;P++)M[P]=0}function _(M){p(M,0)}function p(M,P){let U=r.newAttributes,N=r.enabledAttributes,D=r.attributeDivisors;U[M]=1,N[M]===0&&(i.enableVertexAttribArray(M),N[M]=1),D[M]!==P&&(i.vertexAttribDivisor(M,P),D[M]=P)}function x(){let M=r.newAttributes,P=r.enabledAttributes;for(let U=0,N=P.length;U<N;U++)P[U]!==M[U]&&(i.disableVertexAttribArray(U),P[U]=0)}function b(M,P,U,N,D,I,F){F===!0?i.vertexAttribIPointer(M,P,U,D,I):i.vertexAttribPointer(M,P,U,N,D,I)}function g(M,P,U,N){y();let D=N.attributes,I=U.getAttributes(),F=P.defaultAttributeValues;for(let $ in I){let G=I[$];if(G.location>=0){let ae=D[$];if(ae===void 0&&($==="instanceMatrix"&&M.instanceMatrix&&(ae=M.instanceMatrix),$==="instanceColor"&&M.instanceColor&&(ae=M.instanceColor)),ae!==void 0){let ce=ae.normalized,fe=ae.itemSize,Ie=e.get(ae);if(Ie===void 0)continue;let Qe=Ie.buffer,ee=Ie.type,ue=Ie.bytesPerElement,k=ee===i.INT||ee===i.UNSIGNED_INT||ae.gpuType===Qc;if(ae.isInterleavedBufferAttribute){let B=ae.data,Y=B.stride,de=ae.offset;if(B.isInstancedInterleavedBuffer){for(let me=0;me<G.locationSize;me++)p(G.location+me,B.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=B.meshPerAttribute*B.count)}else for(let me=0;me<G.locationSize;me++)_(G.location+me);i.bindBuffer(i.ARRAY_BUFFER,Qe);for(let me=0;me<G.locationSize;me++)b(G.location+me,fe/G.locationSize,ee,ce,Y*ue,(de+fe/G.locationSize*me)*ue,k)}else{if(ae.isInstancedBufferAttribute){for(let B=0;B<G.locationSize;B++)p(G.location+B,ae.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let B=0;B<G.locationSize;B++)_(G.location+B);i.bindBuffer(i.ARRAY_BUFFER,Qe);for(let B=0;B<G.locationSize;B++)b(G.location+B,fe/G.locationSize,ee,ce,fe*ue,fe/G.locationSize*B*ue,k)}}else if(F!==void 0){let ce=F[$];if(ce!==void 0)switch(ce.length){case 2:i.vertexAttrib2fv(G.location,ce);break;case 3:i.vertexAttrib3fv(G.location,ce);break;case 4:i.vertexAttrib4fv(G.location,ce);break;default:i.vertexAttrib1fv(G.location,ce)}}}}x()}function S(){L();for(let M in n){let P=n[M];for(let U in P){let N=P[U];for(let D in N)u(N[D].object),delete N[D];delete P[U]}delete n[M]}}function w(M){if(n[M.id]===void 0)return;let P=n[M.id];for(let U in P){let N=P[U];for(let D in N)u(N[D].object),delete N[D];delete P[U]}delete n[M.id]}function A(M){for(let P in n){let U=n[P];if(U[M.id]===void 0)continue;let N=U[M.id];for(let D in N)u(N[D].object),delete N[D];delete U[M.id]}}function L(){v(),a=!0,r!==s&&(r=s,c(r.object))}function v(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:v,dispose:S,releaseStatesOfGeometry:w,releaseStatesOfProgram:A,initAttributes:y,enableAttribute:_,disableUnusedAttributes:x}}function i_(i,e,t){let n;function s(c){n=c}function r(c,u){i.drawArrays(n,c,u),t.update(u,n,1)}function a(c,u,h){h!==0&&(i.drawArraysInstanced(n,c,u,h),t.update(u,n,h))}function o(c,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,u,0,h);let f=0;for(let m=0;m<h;m++)f+=u[m];t.update(f,n,1)}function l(c,u,h,d){if(h===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<c.length;m++)a(c[m],u[m],d[m]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,u,0,d,0,h);let m=0;for(let y=0;y<h;y++)m+=u[y]*d[y];t.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function s_(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==fn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let L=A===Lr&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==ii&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==An&&!L)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let h=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),_=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),b=i.getParameter(i.MAX_VARYING_VECTORS),g=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=m>0,w=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:y,maxCubemapSize:_,maxAttributes:p,maxVertexUniforms:x,maxVaryings:b,maxFragmentUniforms:g,vertexTextures:S,maxSamples:w}}function r_(i){let e=this,t=null,n=0,s=!1,r=!1,a=new on,o=new Ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let f=h.length!==0||d||n!==0||s;return s=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,f){let m=h.clippingPlanes,y=h.clipIntersection,_=h.clipShadows,p=i.get(h);if(!s||m===null||m.length===0||r&&!_)r?u(null):c();else{let x=r?0:n,b=x*4,g=p.clippingState||null;l.value=g,g=u(m,d,b,f);for(let S=0;S!==b;++S)g[S]=t[S];p.clippingState=g,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,f,m){let y=h!==null?h.length:0,_=null;if(y!==0){if(_=l.value,m!==!0||_===null){let p=f+y*4,x=d.matrixWorldInverse;o.getNormalMatrix(x),(_===null||_.length<p)&&(_=new Float32Array(p));for(let b=0,g=f;b!==y;++b,g+=4)a.copy(h[b]).applyMatrix4(x,o),a.normal.toArray(_,g),_[g+3]=a.constant}l.value=_,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,_}}function a_(i){let e=new WeakMap;function t(a,o){return o===Fl?a.mapping=Ls:o===kl&&(a.mapping=Ds),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Fl||o===kl)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new gc(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var Hs=class extends Ha{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ts=4,Gu=[.125,.215,.35,.446,.526,.582],Wi=20,pl=new Hs,zu=new He,ml=null,gl=0,_l=0,yl=!1,Gi=(1+Math.sqrt(5))/2,vs=1/Gi,Vu=[new O(-Gi,vs,0),new O(Gi,vs,0),new O(-vs,0,Gi),new O(vs,0,Gi),new O(0,Gi,-vs),new O(0,Gi,vs),new O(-1,1,-1),new O(1,1,-1),new O(-1,1,1),new O(1,1,1)],za=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){ml=this._renderer.getRenderTarget(),gl=this._renderer.getActiveCubeFace(),_l=this._renderer.getActiveMipmapLevel(),yl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=$u(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Xu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(ml,gl,_l),this._renderer.xr.enabled=yl,e.scissorTest=!1,_a(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ls||e.mapping===Ds?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),ml=this._renderer.getRenderTarget(),gl=this._renderer.getActiveCubeFace(),_l=this._renderer.getActiveMipmapLevel(),yl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Qt,minFilter:Qt,generateMipmaps:!1,type:Lr,format:fn,colorSpace:Yt,depthBuffer:!1},s=Wu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Wu(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=o_(r)),this._blurMaterial=l_(r,e,t)}return s}_compileMaterial(e){let t=new Fe(this._lodPlanes[0],e);this._renderer.compile(t,pl)}_sceneToCubeUV(e,t,n,s){let o=new Nt(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,d=u.toneMapping;u.getClearColor(zu),u.toneMapping=wi,u.autoClear=!1;let f=new bt({name:"PMREM.Background",side:en,depthWrite:!1,depthTest:!1}),m=new Fe(new tn,f),y=!1,_=e.background;_?_.isColor&&(f.color.copy(_),e.background=null,y=!0):(f.color.copy(zu),y=!0);for(let p=0;p<6;p++){let x=p%3;x===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):x===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));let b=this._cubeSize;_a(s,x*b,p>2?b:0,b,b),u.setRenderTarget(s),y&&u.render(m,o),u.render(e,o)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=d,u.autoClear=h,e.background=_}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===Ls||e.mapping===Ds;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=$u()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Xu());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new Fe(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;_a(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,pl)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Vu[(s-r-1)%Vu.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new Fe(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Wi-1),y=r/m,_=isFinite(r)?1+Math.floor(u*y):Wi;_>Wi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${_} samples when the maximum is set to ${Wi}`);let p=[],x=0;for(let A=0;A<Wi;++A){let L=A/y,v=Math.exp(-L*L/2);p.push(v),A===0?x+=v:A<_&&(x+=2*v)}for(let A=0;A<p.length;A++)p[A]=p[A]/x;d.envMap.value=e.texture,d.samples.value=_,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:b}=this;d.dTheta.value=m,d.mipInt.value=b-n;let g=this._sizeLods[s],S=3*g*(s>b-Ts?s-b+Ts:0),w=4*(this._cubeSize-g);_a(t,S,w,3*g,2*g),l.setRenderTarget(t),l.render(h,pl)}};function o_(i){let e=[],t=[],n=[],s=i,r=i-Ts+1+Gu.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let l=1/o;a>i-Ts?l=Gu[a-i+Ts-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),u=-c,h=1+c,d=[u,u,h,u,h,h,u,u,h,h,u,h],f=6,m=6,y=3,_=2,p=1,x=new Float32Array(y*m*f),b=new Float32Array(_*m*f),g=new Float32Array(p*m*f);for(let w=0;w<f;w++){let A=w%3*2/3-1,L=w>2?0:-1,v=[A,L,0,A+2/3,L,0,A+2/3,L+1,0,A,L,0,A+2/3,L+1,0,A,L+1,0];x.set(v,y*m*w),b.set(d,_*m*w);let M=[w,w,w,w,w,w];g.set(M,p*m*w)}let S=new Mt;S.setAttribute("position",new vt(x,y)),S.setAttribute("uv",new vt(b,_)),S.setAttribute("faceIndex",new vt(g,p)),e.push(S),s>Ts&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Wu(i,e,t){let n=new si(i,e,t);return n.texture.mapping=vo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function _a(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function l_(i,e,t){let n=new Float32Array(Wi),s=new O(0,1,0);return new Fn({name:"SphericalGaussianBlur",defines:{n:Wi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:lh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Si,depthTest:!1,depthWrite:!1})}function Xu(){return new Fn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:lh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Si,depthTest:!1,depthWrite:!1})}function $u(){return new Fn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:lh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Si,depthTest:!1,depthWrite:!1})}function lh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function c_(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===Fl||l===kl,u=l===Ls||l===Ds;if(c||u){let h=e.get(o),d=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new za(i)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{let f=o.image;return c&&f&&f.height>0||u&&f&&s(f)?(t===null&&(t=new za(i)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let l=0,c=6;for(let u=0;u<c;u++)o[u]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function h_(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&ar("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function u_(i,e,t,n){let s={},r=new WeakMap;function a(h){let d=h.target;d.index!==null&&e.remove(d.index);for(let m in d.attributes)e.remove(d.attributes[m]);for(let m in d.morphAttributes){let y=d.morphAttributes[m];for(let _=0,p=y.length;_<p;_++)e.remove(y[_])}d.removeEventListener("dispose",a),delete s[d.id];let f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(h,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function l(h){let d=h.attributes;for(let m in d)e.update(d[m],i.ARRAY_BUFFER);let f=h.morphAttributes;for(let m in f){let y=f[m];for(let _=0,p=y.length;_<p;_++)e.update(y[_],i.ARRAY_BUFFER)}}function c(h){let d=[],f=h.index,m=h.attributes.position,y=0;if(f!==null){let x=f.array;y=f.version;for(let b=0,g=x.length;b<g;b+=3){let S=x[b+0],w=x[b+1],A=x[b+2];d.push(S,w,w,A,A,S)}}else if(m!==void 0){let x=m.array;y=m.version;for(let b=0,g=x.length/3-1;b<g;b+=3){let S=b+0,w=b+1,A=b+2;d.push(S,w,w,A,A,S)}}else return;let _=new(Zd(d)?Ba:ka)(d,1);_.version=y;let p=r.get(h);p&&e.remove(p),r.set(h,_)}function u(h){let d=r.get(h);if(d){let f=h.index;f!==null&&d.version<f.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:u}}function d_(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*a),t.update(f,n,1)}function c(d,f,m){m!==0&&(i.drawElementsInstanced(n,f,r,d*a,m),t.update(f,n,m))}function u(d,f,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,m);let _=0;for(let p=0;p<m;p++)_+=f[p];t.update(_,n,1)}function h(d,f,m,y){if(m===0)return;let _=e.get("WEBGL_multi_draw");if(_===null)for(let p=0;p<d.length;p++)c(d[p]/a,f[p],y[p]);else{_.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,y,0,m);let p=0;for(let x=0;x<m;x++)p+=f[x]*y[x];t.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function f_(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function p_(i,e,t){let n=new WeakMap,s=new ct;function r(a,o,l){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(o);if(d===void 0||d.count!==h){let v=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",v)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,_=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],b=0;f===!0&&(b=1),m===!0&&(b=2),y===!0&&(b=3);let g=o.attributes.position.count*b,S=1;g>e.maxTextureSize&&(S=Math.ceil(g/e.maxTextureSize),g=e.maxTextureSize);let w=new Float32Array(g*S*4*h),A=new Fa(w,g,S,h);A.type=An,A.needsUpdate=!0;let L=b*4;for(let M=0;M<h;M++){let P=_[M],U=p[M],N=x[M],D=g*S*4*M;for(let I=0;I<P.count;I++){let F=I*L;f===!0&&(s.fromBufferAttribute(P,I),w[D+F+0]=s.x,w[D+F+1]=s.y,w[D+F+2]=s.z,w[D+F+3]=0),m===!0&&(s.fromBufferAttribute(U,I),w[D+F+4]=s.x,w[D+F+5]=s.y,w[D+F+6]=s.z,w[D+F+7]=0),y===!0&&(s.fromBufferAttribute(N,I),w[D+F+8]=s.x,w[D+F+9]=s.y,w[D+F+10]=s.z,w[D+F+11]=N.itemSize===4?s.w:1)}}d={count:h,texture:A,size:new he(g,S)},n.set(o,d),o.addEventListener("dispose",v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let m=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",m),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function m_(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,u=l.geometry,h=e.get(l,u);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return h}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var Va=class extends Gt{constructor(e,t,n,s,r,a,o,l,c,u=Rs){if(u!==Rs&&u!==Os)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===Rs&&(n=$i),n===void 0&&u===Os&&(n=Ns),super(null,s,r,a,o,l,u,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:$t,this.minFilter=l!==void 0?l:$t,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ef=new Gt,Yu=new Va(1,1),tf=new Fa,nf=new pc,sf=new Ga,qu=[],Ku=[],Zu=new Float32Array(16),ju=new Float32Array(9),Ju=new Float32Array(4);function $s(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=qu[s];if(r===void 0&&(r=new Float32Array(s),qu[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Ot(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ut(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function wo(i,e){let t=Ku[e];t===void 0&&(t=new Int32Array(e),Ku[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function g_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function __(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;i.uniform2fv(this.addr,e),Ut(t,e)}}function y_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ot(t,e))return;i.uniform3fv(this.addr,e),Ut(t,e)}}function x_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;i.uniform4fv(this.addr,e),Ut(t,e)}}function v_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ut(t,e)}else{if(Ot(t,n))return;Ju.set(n),i.uniformMatrix2fv(this.addr,!1,Ju),Ut(t,n)}}function b_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ut(t,e)}else{if(Ot(t,n))return;ju.set(n),i.uniformMatrix3fv(this.addr,!1,ju),Ut(t,n)}}function M_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ut(t,e)}else{if(Ot(t,n))return;Zu.set(n),i.uniformMatrix4fv(this.addr,!1,Zu),Ut(t,n)}}function S_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function w_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;i.uniform2iv(this.addr,e),Ut(t,e)}}function T_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ot(t,e))return;i.uniform3iv(this.addr,e),Ut(t,e)}}function E_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;i.uniform4iv(this.addr,e),Ut(t,e)}}function A_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function R_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;i.uniform2uiv(this.addr,e),Ut(t,e)}}function C_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ot(t,e))return;i.uniform3uiv(this.addr,e),Ut(t,e)}}function P_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;i.uniform4uiv(this.addr,e),Ut(t,e)}}function I_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Yu.compareFunction=Kd,r=Yu):r=ef,t.setTexture2D(e||r,s)}function L_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||nf,s)}function D_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||sf,s)}function N_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||tf,s)}function O_(i){switch(i){case 5126:return g_;case 35664:return __;case 35665:return y_;case 35666:return x_;case 35674:return v_;case 35675:return b_;case 35676:return M_;case 5124:case 35670:return S_;case 35667:case 35671:return w_;case 35668:case 35672:return T_;case 35669:case 35673:return E_;case 5125:return A_;case 36294:return R_;case 36295:return C_;case 36296:return P_;case 35678:case 36198:case 36298:case 36306:case 35682:return I_;case 35679:case 36299:case 36307:return L_;case 35680:case 36300:case 36308:case 36293:return D_;case 36289:case 36303:case 36311:case 36292:return N_}}function U_(i,e){i.uniform1fv(this.addr,e)}function F_(i,e){let t=$s(e,this.size,2);i.uniform2fv(this.addr,t)}function k_(i,e){let t=$s(e,this.size,3);i.uniform3fv(this.addr,t)}function B_(i,e){let t=$s(e,this.size,4);i.uniform4fv(this.addr,t)}function H_(i,e){let t=$s(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function G_(i,e){let t=$s(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function z_(i,e){let t=$s(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function V_(i,e){i.uniform1iv(this.addr,e)}function W_(i,e){i.uniform2iv(this.addr,e)}function X_(i,e){i.uniform3iv(this.addr,e)}function $_(i,e){i.uniform4iv(this.addr,e)}function Y_(i,e){i.uniform1uiv(this.addr,e)}function q_(i,e){i.uniform2uiv(this.addr,e)}function K_(i,e){i.uniform3uiv(this.addr,e)}function Z_(i,e){i.uniform4uiv(this.addr,e)}function j_(i,e,t){let n=this.cache,s=e.length,r=wo(t,s);Ot(n,r)||(i.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||ef,r[a])}function J_(i,e,t){let n=this.cache,s=e.length,r=wo(t,s);Ot(n,r)||(i.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||nf,r[a])}function Q_(i,e,t){let n=this.cache,s=e.length,r=wo(t,s);Ot(n,r)||(i.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||sf,r[a])}function ey(i,e,t){let n=this.cache,s=e.length,r=wo(t,s);Ot(n,r)||(i.uniform1iv(this.addr,r),Ut(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||tf,r[a])}function ty(i){switch(i){case 5126:return U_;case 35664:return F_;case 35665:return k_;case 35666:return B_;case 35674:return H_;case 35675:return G_;case 35676:return z_;case 5124:case 35670:return V_;case 35667:case 35671:return W_;case 35668:case 35672:return X_;case 35669:case 35673:return $_;case 5125:return Y_;case 36294:return q_;case 36295:return K_;case 36296:return Z_;case 35678:case 36198:case 36298:case 36306:case 35682:return j_;case 35679:case 36299:case 36307:return J_;case 35680:case 36300:case 36308:case 36293:return Q_;case 36289:case 36303:case 36311:case 36292:return ey}}var _c=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=O_(t.type)}},yc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ty(t.type)}},xc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},xl=/(\w+)(\])?(\[|\.)?/g;function Qu(i,e){i.seq.push(e),i.map[e.id]=e}function ny(i,e,t){let n=i.name,s=n.length;for(xl.lastIndex=0;;){let r=xl.exec(n),a=xl.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Qu(t,c===void 0?new _c(o,i,e):new yc(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new xc(o),Qu(t,h)),t=h}}}var Ps=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);ny(r,a,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function ed(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var iy=37297,sy=0;function ry(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var td=new Ke;function ay(i){it._getMatrix(td,it.workingColorSpace,i);let e=`mat3( ${td.elements.map(t=>t.toFixed(4))} )`;switch(it.getTransfer(i)){case Mo:return[e,"LinearTransferOETF"];case mt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function nd(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+ry(i.getShaderSource(e),a)}else return s}function oy(i,e){let t=ay(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function ly(i,e){let t;switch(e){case mp:t="Linear";break;case gp:t="Reinhard";break;case _p:t="Cineon";break;case jc:t="ACESFilmic";break;case xp:t="AgX";break;case vp:t="Neutral";break;case yp:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ya=new O;function cy(){it.getLuminanceCoefficients(ya);let i=ya.x.toFixed(4),e=ya.y.toFixed(4),t=ya.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function hy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(or).join(`
`)}function uy(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function dy(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function or(i){return i!==""}function id(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function sd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var fy=/^[ \t]*#include +<([\w\d./]+)>/gm;function vc(i){return i.replace(fy,my)}var py=new Map;function my(i,e){let t=Je[e];if(t===void 0){let n=py.get(e);if(n!==void 0)t=Je[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return vc(t)}var gy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function rd(i){return i.replace(gy,_y)}function _y(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function ad(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function yy(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Od?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===xo?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Qn&&(e="SHADOWMAP_TYPE_VSM"),e}function xy(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ls:case Ds:e="ENVMAP_TYPE_CUBE";break;case vo:e="ENVMAP_TYPE_CUBE_UV";break}return e}function vy(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Ds&&(e="ENVMAP_MODE_REFRACTION"),e}function by(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Ud:e="ENVMAP_BLENDING_MULTIPLY";break;case fp:e="ENVMAP_BLENDING_MIX";break;case pp:e="ENVMAP_BLENDING_ADD";break}return e}function My(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Sy(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=yy(t),c=xy(t),u=vy(t),h=by(t),d=My(t),f=hy(t),m=uy(r),y=s.createProgram(),_,p,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(or).join(`
`),_.length>0&&(_+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(or).join(`
`),p.length>0&&(p+=`
`)):(_=[ad(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(or).join(`
`),p=[ad(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==wi?"#define TONE_MAPPING":"",t.toneMapping!==wi?Je.tonemapping_pars_fragment:"",t.toneMapping!==wi?ly("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Je.colorspace_pars_fragment,oy("linearToOutputTexel",t.outputColorSpace),cy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(or).join(`
`)),a=vc(a),a=id(a,t),a=sd(a,t),o=vc(o),o=id(o,t),o=sd(o,t),a=rd(a),o=rd(o),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,_=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,p=["#define varying in",t.glslVersion===xu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===xu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let b=x+_+a,g=x+p+o,S=ed(s,s.VERTEX_SHADER,b),w=ed(s,s.FRAGMENT_SHADER,g);s.attachShader(y,S),s.attachShader(y,w),t.index0AttributeName!==void 0?s.bindAttribLocation(y,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function A(P){if(i.debug.checkShaderErrors){let U=s.getProgramInfoLog(y).trim(),N=s.getShaderInfoLog(S).trim(),D=s.getShaderInfoLog(w).trim(),I=!0,F=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(I=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,y,S,w);else{let $=nd(s,S,"vertex"),G=nd(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+U+`
`+$+`
`+G)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(N===""||D==="")&&(F=!1);F&&(P.diagnostics={runnable:I,programLog:U,vertexShader:{log:N,prefix:_},fragmentShader:{log:D,prefix:p}})}s.deleteShader(S),s.deleteShader(w),L=new Ps(s,y),v=dy(s,y)}let L;this.getUniforms=function(){return L===void 0&&A(this),L};let v;this.getAttributes=function(){return v===void 0&&A(this),v};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(y,iy)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=sy++,this.cacheKey=e,this.usedTimes=1,this.program=y,this.vertexShader=S,this.fragmentShader=w,this}var wy=0,bc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Mc(e),t.set(e,n)),n}},Mc=class{constructor(e){this.id=wy++,this.code=e,this.usedTimes=0}};function Ty(i,e,t,n,s,r,a){let o=new _r,l=new bc,c=new Set,u=[],h=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(v){return c.add(v),v===0?"uv":`uv${v}`}function _(v,M,P,U,N){let D=U.fog,I=N.geometry,F=v.isMeshStandardMaterial?U.environment:null,$=(v.isMeshStandardMaterial?t:e).get(v.envMap||F),G=$&&$.mapping===vo?$.image.height:null,ae=m[v.type];v.precision!==null&&(f=s.getMaxPrecision(v.precision),f!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",f,"instead."));let ce=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,fe=ce!==void 0?ce.length:0,Ie=0;I.morphAttributes.position!==void 0&&(Ie=1),I.morphAttributes.normal!==void 0&&(Ie=2),I.morphAttributes.color!==void 0&&(Ie=3);let Qe,ee,ue,k;if(ae){let dt=Dn[ae];Qe=dt.vertexShader,ee=dt.fragmentShader}else Qe=v.vertexShader,ee=v.fragmentShader,l.update(v),ue=l.getVertexShaderID(v),k=l.getFragmentShaderID(v);let B=i.getRenderTarget(),Y=i.state.buffers.depth.getReversed(),de=N.isInstancedMesh===!0,me=N.isBatchedMesh===!0,ge=!!v.map,J=!!v.matcap,oe=!!$,C=!!v.aoMap,Ae=!!v.lightMap,re=!!v.bumpMap,be=!!v.normalMap,_e=!!v.displacementMap,Be=!!v.emissiveMap,Ee=!!v.metalnessMap,R=!!v.roughnessMap,T=v.anisotropy>0,X=v.clearcoat>0,ne=v.dispersion>0,le=v.iridescence>0,ie=v.sheen>0,Le=v.transmission>0,ve=T&&!!v.anisotropyMap,Re=X&&!!v.clearcoatMap,nt=X&&!!v.clearcoatNormalMap,pe=X&&!!v.clearcoatRoughnessMap,Ce=le&&!!v.iridescenceMap,ze=le&&!!v.iridescenceThicknessMap,Xe=ie&&!!v.sheenColorMap,Pe=ie&&!!v.sheenRoughnessMap,ot=!!v.specularMap,je=!!v.specularColorMap,yt=!!v.specularIntensityMap,z=Le&&!!v.transmissionMap,Me=Le&&!!v.thicknessMap,Q=!!v.gradientMap,se=!!v.alphaMap,Te=v.alphaTest>0,Se=!!v.alphaHash,Ye=!!v.extensions,It=wi;v.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(It=i.toneMapping);let Vt={shaderID:ae,shaderType:v.type,shaderName:v.name,vertexShader:Qe,fragmentShader:ee,defines:v.defines,customVertexShaderID:ue,customFragmentShaderID:k,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:f,batching:me,batchingColor:me&&N._colorsTexture!==null,instancing:de,instancingColor:de&&N.instanceColor!==null,instancingMorph:de&&N.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:B===null?i.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:Yt,alphaToCoverage:!!v.alphaToCoverage,map:ge,matcap:J,envMap:oe,envMapMode:oe&&$.mapping,envMapCubeUVHeight:G,aoMap:C,lightMap:Ae,bumpMap:re,normalMap:be,displacementMap:d&&_e,emissiveMap:Be,normalMapObjectSpace:be&&v.normalMapType===Rp,normalMapTangentSpace:be&&v.normalMapType===qd,metalnessMap:Ee,roughnessMap:R,anisotropy:T,anisotropyMap:ve,clearcoat:X,clearcoatMap:Re,clearcoatNormalMap:nt,clearcoatRoughnessMap:pe,dispersion:ne,iridescence:le,iridescenceMap:Ce,iridescenceThicknessMap:ze,sheen:ie,sheenColorMap:Xe,sheenRoughnessMap:Pe,specularMap:ot,specularColorMap:je,specularIntensityMap:yt,transmission:Le,transmissionMap:z,thicknessMap:Me,gradientMap:Q,opaque:v.transparent===!1&&v.blending===As&&v.alphaToCoverage===!1,alphaMap:se,alphaTest:Te,alphaHash:Se,combine:v.combine,mapUv:ge&&y(v.map.channel),aoMapUv:C&&y(v.aoMap.channel),lightMapUv:Ae&&y(v.lightMap.channel),bumpMapUv:re&&y(v.bumpMap.channel),normalMapUv:be&&y(v.normalMap.channel),displacementMapUv:_e&&y(v.displacementMap.channel),emissiveMapUv:Be&&y(v.emissiveMap.channel),metalnessMapUv:Ee&&y(v.metalnessMap.channel),roughnessMapUv:R&&y(v.roughnessMap.channel),anisotropyMapUv:ve&&y(v.anisotropyMap.channel),clearcoatMapUv:Re&&y(v.clearcoatMap.channel),clearcoatNormalMapUv:nt&&y(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:pe&&y(v.clearcoatRoughnessMap.channel),iridescenceMapUv:Ce&&y(v.iridescenceMap.channel),iridescenceThicknessMapUv:ze&&y(v.iridescenceThicknessMap.channel),sheenColorMapUv:Xe&&y(v.sheenColorMap.channel),sheenRoughnessMapUv:Pe&&y(v.sheenRoughnessMap.channel),specularMapUv:ot&&y(v.specularMap.channel),specularColorMapUv:je&&y(v.specularColorMap.channel),specularIntensityMapUv:yt&&y(v.specularIntensityMap.channel),transmissionMapUv:z&&y(v.transmissionMap.channel),thicknessMapUv:Me&&y(v.thicknessMap.channel),alphaMapUv:se&&y(v.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(be||T),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!I.attributes.uv&&(ge||se),fog:!!D,useFog:v.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Y,skinning:N.isSkinnedMesh===!0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:fe,morphTextureStride:Ie,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:It,decodeVideoTexture:ge&&v.map.isVideoTexture===!0&&it.getTransfer(v.map.colorSpace)===mt,decodeVideoTextureEmissive:Be&&v.emissiveMap.isVideoTexture===!0&&it.getTransfer(v.emissiveMap.colorSpace)===mt,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Rt,flipSided:v.side===en,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Ye&&v.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ye&&v.extensions.multiDraw===!0||me)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Vt.vertexUv1s=c.has(1),Vt.vertexUv2s=c.has(2),Vt.vertexUv3s=c.has(3),c.clear(),Vt}function p(v){let M=[];if(v.shaderID?M.push(v.shaderID):(M.push(v.customVertexShaderID),M.push(v.customFragmentShaderID)),v.defines!==void 0)for(let P in v.defines)M.push(P),M.push(v.defines[P]);return v.isRawShaderMaterial===!1&&(x(M,v),b(M,v),M.push(i.outputColorSpace)),M.push(v.customProgramCacheKey),M.join()}function x(v,M){v.push(M.precision),v.push(M.outputColorSpace),v.push(M.envMapMode),v.push(M.envMapCubeUVHeight),v.push(M.mapUv),v.push(M.alphaMapUv),v.push(M.lightMapUv),v.push(M.aoMapUv),v.push(M.bumpMapUv),v.push(M.normalMapUv),v.push(M.displacementMapUv),v.push(M.emissiveMapUv),v.push(M.metalnessMapUv),v.push(M.roughnessMapUv),v.push(M.anisotropyMapUv),v.push(M.clearcoatMapUv),v.push(M.clearcoatNormalMapUv),v.push(M.clearcoatRoughnessMapUv),v.push(M.iridescenceMapUv),v.push(M.iridescenceThicknessMapUv),v.push(M.sheenColorMapUv),v.push(M.sheenRoughnessMapUv),v.push(M.specularMapUv),v.push(M.specularColorMapUv),v.push(M.specularIntensityMapUv),v.push(M.transmissionMapUv),v.push(M.thicknessMapUv),v.push(M.combine),v.push(M.fogExp2),v.push(M.sizeAttenuation),v.push(M.morphTargetsCount),v.push(M.morphAttributeCount),v.push(M.numDirLights),v.push(M.numPointLights),v.push(M.numSpotLights),v.push(M.numSpotLightMaps),v.push(M.numHemiLights),v.push(M.numRectAreaLights),v.push(M.numDirLightShadows),v.push(M.numPointLightShadows),v.push(M.numSpotLightShadows),v.push(M.numSpotLightShadowsWithMaps),v.push(M.numLightProbes),v.push(M.shadowMapType),v.push(M.toneMapping),v.push(M.numClippingPlanes),v.push(M.numClipIntersection),v.push(M.depthPacking)}function b(v,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),v.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),v.push(o.mask)}function g(v){let M=m[v.type],P;if(M){let U=Dn[M];P=mm.clone(U.uniforms)}else P=v.uniforms;return P}function S(v,M){let P;for(let U=0,N=u.length;U<N;U++){let D=u[U];if(D.cacheKey===M){P=D,++P.usedTimes;break}}return P===void 0&&(P=new Sy(i,M,v,r),u.push(P)),P}function w(v){if(--v.usedTimes===0){let M=u.indexOf(v);u[M]=u[u.length-1],u.pop(),v.destroy()}}function A(v){l.remove(v)}function L(){l.dispose()}return{getParameters:_,getProgramCacheKey:p,getUniforms:g,acquireProgram:S,releaseProgram:w,releaseShaderCache:A,programs:u,dispose:L}}function Ey(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Ay(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function od(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function ld(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(h,d,f,m,y,_){let p=i[e];return p===void 0?(p={id:h.id,object:h,geometry:d,material:f,groupOrder:m,renderOrder:h.renderOrder,z:y,group:_},i[e]=p):(p.id=h.id,p.object=h,p.geometry=d,p.material=f,p.groupOrder=m,p.renderOrder=h.renderOrder,p.z=y,p.group=_),e++,p}function o(h,d,f,m,y,_){let p=a(h,d,f,m,y,_);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):t.push(p)}function l(h,d,f,m,y,_){let p=a(h,d,f,m,y,_);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function c(h,d){t.length>1&&t.sort(h||Ay),n.length>1&&n.sort(d||od),s.length>1&&s.sort(d||od)}function u(){for(let h=e,d=i.length;h<d;h++){let f=i[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:u,sort:c}}function Ry(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new ld,i.set(n,[a])):s>=r.length?(a=new ld,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Cy(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new O,color:new He};break;case"SpotLight":t={position:new O,direction:new O,color:new He,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new He,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new He,groundColor:new He};break;case"RectAreaLight":t={color:new He,position:new O,halfWidth:new O,halfHeight:new O};break}return i[e.id]=t,t}}}function Py(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new he};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new he};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new he,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Iy=0;function Ly(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Dy(i){let e=new Cy,t=Py(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new O);let s=new O,r=new We,a=new We;function o(c){let u=0,h=0,d=0;for(let v=0;v<9;v++)n.probe[v].set(0,0,0);let f=0,m=0,y=0,_=0,p=0,x=0,b=0,g=0,S=0,w=0,A=0;c.sort(Ly);for(let v=0,M=c.length;v<M;v++){let P=c[v],U=P.color,N=P.intensity,D=P.distance,I=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=U.r*N,h+=U.g*N,d+=U.b*N;else if(P.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(P.sh.coefficients[F],N);A++}else if(P.isDirectionalLight){let F=e.get(P);if(F.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let $=P.shadow,G=t.get(P);G.shadowIntensity=$.intensity,G.shadowBias=$.bias,G.shadowNormalBias=$.normalBias,G.shadowRadius=$.radius,G.shadowMapSize=$.mapSize,n.directionalShadow[f]=G,n.directionalShadowMap[f]=I,n.directionalShadowMatrix[f]=P.shadow.matrix,x++}n.directional[f]=F,f++}else if(P.isSpotLight){let F=e.get(P);F.position.setFromMatrixPosition(P.matrixWorld),F.color.copy(U).multiplyScalar(N),F.distance=D,F.coneCos=Math.cos(P.angle),F.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),F.decay=P.decay,n.spot[y]=F;let $=P.shadow;if(P.map&&(n.spotLightMap[S]=P.map,S++,$.updateMatrices(P),P.castShadow&&w++),n.spotLightMatrix[y]=$.matrix,P.castShadow){let G=t.get(P);G.shadowIntensity=$.intensity,G.shadowBias=$.bias,G.shadowNormalBias=$.normalBias,G.shadowRadius=$.radius,G.shadowMapSize=$.mapSize,n.spotShadow[y]=G,n.spotShadowMap[y]=I,g++}y++}else if(P.isRectAreaLight){let F=e.get(P);F.color.copy(U).multiplyScalar(N),F.halfWidth.set(P.width*.5,0,0),F.halfHeight.set(0,P.height*.5,0),n.rectArea[_]=F,_++}else if(P.isPointLight){let F=e.get(P);if(F.color.copy(P.color).multiplyScalar(P.intensity),F.distance=P.distance,F.decay=P.decay,P.castShadow){let $=P.shadow,G=t.get(P);G.shadowIntensity=$.intensity,G.shadowBias=$.bias,G.shadowNormalBias=$.normalBias,G.shadowRadius=$.radius,G.shadowMapSize=$.mapSize,G.shadowCameraNear=$.camera.near,G.shadowCameraFar=$.camera.far,n.pointShadow[m]=G,n.pointShadowMap[m]=I,n.pointShadowMatrix[m]=P.shadow.matrix,b++}n.point[m]=F,m++}else if(P.isHemisphereLight){let F=e.get(P);F.skyColor.copy(P.color).multiplyScalar(N),F.groundColor.copy(P.groundColor).multiplyScalar(N),n.hemi[p]=F,p++}}_>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=xe.LTC_FLOAT_1,n.rectAreaLTC2=xe.LTC_FLOAT_2):(n.rectAreaLTC1=xe.LTC_HALF_1,n.rectAreaLTC2=xe.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let L=n.hash;(L.directionalLength!==f||L.pointLength!==m||L.spotLength!==y||L.rectAreaLength!==_||L.hemiLength!==p||L.numDirectionalShadows!==x||L.numPointShadows!==b||L.numSpotShadows!==g||L.numSpotMaps!==S||L.numLightProbes!==A)&&(n.directional.length=f,n.spot.length=y,n.rectArea.length=_,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=b,n.pointShadowMap.length=b,n.spotShadow.length=g,n.spotShadowMap.length=g,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=b,n.spotLightMatrix.length=g+S-w,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=A,L.directionalLength=f,L.pointLength=m,L.spotLength=y,L.rectAreaLength=_,L.hemiLength=p,L.numDirectionalShadows=x,L.numPointShadows=b,L.numSpotShadows=g,L.numSpotMaps=S,L.numLightProbes=A,n.version=Iy++)}function l(c,u){let h=0,d=0,f=0,m=0,y=0,_=u.matrixWorldInverse;for(let p=0,x=c.length;p<x;p++){let b=c[p];if(b.isDirectionalLight){let g=n.directional[h];g.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),g.direction.sub(s),g.direction.transformDirection(_),h++}else if(b.isSpotLight){let g=n.spot[f];g.position.setFromMatrixPosition(b.matrixWorld),g.position.applyMatrix4(_),g.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),g.direction.sub(s),g.direction.transformDirection(_),f++}else if(b.isRectAreaLight){let g=n.rectArea[m];g.position.setFromMatrixPosition(b.matrixWorld),g.position.applyMatrix4(_),a.identity(),r.copy(b.matrixWorld),r.premultiply(_),a.extractRotation(r),g.halfWidth.set(b.width*.5,0,0),g.halfHeight.set(0,b.height*.5,0),g.halfWidth.applyMatrix4(a),g.halfHeight.applyMatrix4(a),m++}else if(b.isPointLight){let g=n.point[d];g.position.setFromMatrixPosition(b.matrixWorld),g.position.applyMatrix4(_),d++}else if(b.isHemisphereLight){let g=n.hemi[y];g.direction.setFromMatrixPosition(b.matrixWorld),g.direction.transformDirection(_),y++}}}return{setup:o,setupView:l,state:n}}function cd(i){let e=new Dy(i),t=[],n=[];function s(u){c.camera=u,t.length=0,n.length=0}function r(u){t.push(u)}function a(u){n.push(u)}function o(){e.setup(t)}function l(u){e.setupView(t,u)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Ny(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new cd(i),e.set(s,[o])):r>=a.length?(o=new cd(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var Sc=class extends cn{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Ep,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},wc=class extends cn{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Oy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Uy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Fy(i,e,t){let n=new yr,s=new he,r=new he,a=new ct,o=new Sc({depthPacking:Ap}),l=new wc,c={},u=t.maxTextureSize,h={[mn]:en,[en]:mn,[Rt]:Rt},d=new Fn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new he},radius:{value:4}},vertexShader:Oy,fragmentShader:Uy}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new Mt;m.setAttribute("position",new vt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Fe(m,d),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Od;let p=this.type;this.render=function(w,A,L){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||w.length===0)return;let v=i.getRenderTarget(),M=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),U=i.state;U.setBlending(Si),U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let N=p!==Qn&&this.type===Qn,D=p===Qn&&this.type!==Qn;for(let I=0,F=w.length;I<F;I++){let $=w[I],G=$.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let ae=G.getFrameExtents();if(s.multiply(ae),r.copy(G.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/ae.x),s.x=r.x*ae.x,G.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/ae.y),s.y=r.y*ae.y,G.mapSize.y=r.y)),G.map===null||N===!0||D===!0){let fe=this.type!==Qn?{minFilter:$t,magFilter:$t}:{};G.map!==null&&G.map.dispose(),G.map=new si(s.x,s.y,fe),G.map.texture.name=$.name+".shadowMap",G.camera.updateProjectionMatrix()}i.setRenderTarget(G.map),i.clear();let ce=G.getViewportCount();for(let fe=0;fe<ce;fe++){let Ie=G.getViewport(fe);a.set(r.x*Ie.x,r.y*Ie.y,r.x*Ie.z,r.y*Ie.w),U.viewport(a),G.updateMatrices($,fe),n=G.getFrustum(),g(A,L,G.camera,$,this.type)}G.isPointLightShadow!==!0&&this.type===Qn&&x(G,L),G.needsUpdate=!1}p=this.type,_.needsUpdate=!1,i.setRenderTarget(v,M,P)};function x(w,A){let L=e.update(y);d.defines.VSM_SAMPLES!==w.blurSamples&&(d.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new si(s.x,s.y)),d.uniforms.shadow_pass.value=w.map.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(A,null,L,d,y,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(A,null,L,f,y,null)}function b(w,A,L,v){let M=null,P=L.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)M=P;else if(M=L.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let U=M.uuid,N=A.uuid,D=c[U];D===void 0&&(D={},c[U]=D);let I=D[N];I===void 0&&(I=M.clone(),D[N]=I,A.addEventListener("dispose",S)),M=I}if(M.visible=A.visible,M.wireframe=A.wireframe,v===Qn?M.side=A.shadowSide!==null?A.shadowSide:A.side:M.side=A.shadowSide!==null?A.shadowSide:h[A.side],M.alphaMap=A.alphaMap,M.alphaTest=A.alphaTest,M.map=A.map,M.clipShadows=A.clipShadows,M.clippingPlanes=A.clippingPlanes,M.clipIntersection=A.clipIntersection,M.displacementMap=A.displacementMap,M.displacementScale=A.displacementScale,M.displacementBias=A.displacementBias,M.wireframeLinewidth=A.wireframeLinewidth,M.linewidth=A.linewidth,L.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let U=i.properties.get(M);U.light=L}return M}function g(w,A,L,v,M){if(w.visible===!1)return;if(w.layers.test(A.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&M===Qn)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,w.matrixWorld);let N=e.update(w),D=w.material;if(Array.isArray(D)){let I=N.groups;for(let F=0,$=I.length;F<$;F++){let G=I[F],ae=D[G.materialIndex];if(ae&&ae.visible){let ce=b(w,ae,v,M);w.onBeforeShadow(i,w,A,L,N,ce,G),i.renderBufferDirect(L,null,N,ce,w,G),w.onAfterShadow(i,w,A,L,N,ce,G)}}}else if(D.visible){let I=b(w,D,v,M);w.onBeforeShadow(i,w,A,L,N,I,null),i.renderBufferDirect(L,null,N,I,w,null),w.onAfterShadow(i,w,A,L,N,I,null)}}let U=w.children;for(let N=0,D=U.length;N<D;N++)g(U[N],A,L,v,M)}function S(w){w.target.removeEventListener("dispose",S);for(let L in c){let v=c[L],M=w.target.uuid;M in v&&(v[M].dispose(),delete v[M])}}}var ky={[Pl]:Il,[Ll]:Ol,[Dl]:Ul,[Is]:Nl,[Il]:Pl,[Ol]:Ll,[Ul]:Dl,[Nl]:Is};function By(i,e){function t(){let z=!1,Me=new ct,Q=null,se=new ct(0,0,0,0);return{setMask:function(Te){Q!==Te&&!z&&(i.colorMask(Te,Te,Te,Te),Q=Te)},setLocked:function(Te){z=Te},setClear:function(Te,Se,Ye,It,Vt){Vt===!0&&(Te*=It,Se*=It,Ye*=It),Me.set(Te,Se,Ye,It),se.equals(Me)===!1&&(i.clearColor(Te,Se,Ye,It),se.copy(Me))},reset:function(){z=!1,Q=null,se.set(-1,0,0,0)}}}function n(){let z=!1,Me=!1,Q=null,se=null,Te=null;return{setReversed:function(Se){if(Me!==Se){let Ye=e.get("EXT_clip_control");Me?Ye.clipControlEXT(Ye.LOWER_LEFT_EXT,Ye.ZERO_TO_ONE_EXT):Ye.clipControlEXT(Ye.LOWER_LEFT_EXT,Ye.NEGATIVE_ONE_TO_ONE_EXT);let It=Te;Te=null,this.setClear(It)}Me=Se},getReversed:function(){return Me},setTest:function(Se){Se?B(i.DEPTH_TEST):Y(i.DEPTH_TEST)},setMask:function(Se){Q!==Se&&!z&&(i.depthMask(Se),Q=Se)},setFunc:function(Se){if(Me&&(Se=ky[Se]),se!==Se){switch(Se){case Pl:i.depthFunc(i.NEVER);break;case Il:i.depthFunc(i.ALWAYS);break;case Ll:i.depthFunc(i.LESS);break;case Is:i.depthFunc(i.LEQUAL);break;case Dl:i.depthFunc(i.EQUAL);break;case Nl:i.depthFunc(i.GEQUAL);break;case Ol:i.depthFunc(i.GREATER);break;case Ul:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}se=Se}},setLocked:function(Se){z=Se},setClear:function(Se){Te!==Se&&(Me&&(Se=1-Se),i.clearDepth(Se),Te=Se)},reset:function(){z=!1,Q=null,se=null,Te=null,Me=!1}}}function s(){let z=!1,Me=null,Q=null,se=null,Te=null,Se=null,Ye=null,It=null,Vt=null;return{setTest:function(dt){z||(dt?B(i.STENCIL_TEST):Y(i.STENCIL_TEST))},setMask:function(dt){Me!==dt&&!z&&(i.stencilMask(dt),Me=dt)},setFunc:function(dt,bn,Vn){(Q!==dt||se!==bn||Te!==Vn)&&(i.stencilFunc(dt,bn,Vn),Q=dt,se=bn,Te=Vn)},setOp:function(dt,bn,Vn){(Se!==dt||Ye!==bn||It!==Vn)&&(i.stencilOp(dt,bn,Vn),Se=dt,Ye=bn,It=Vn)},setLocked:function(dt){z=dt},setClear:function(dt){Vt!==dt&&(i.clearStencil(dt),Vt=dt)},reset:function(){z=!1,Me=null,Q=null,se=null,Te=null,Se=null,Ye=null,It=null,Vt=null}}}let r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap,u={},h={},d=new WeakMap,f=[],m=null,y=!1,_=null,p=null,x=null,b=null,g=null,S=null,w=null,A=new He(0,0,0),L=0,v=!1,M=null,P=null,U=null,N=null,D=null,I=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,$=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(G)[1]),F=$>=1):G.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),F=$>=2);let ae=null,ce={},fe=i.getParameter(i.SCISSOR_BOX),Ie=i.getParameter(i.VIEWPORT),Qe=new ct().fromArray(fe),ee=new ct().fromArray(Ie);function ue(z,Me,Q,se){let Te=new Uint8Array(4),Se=i.createTexture();i.bindTexture(z,Se),i.texParameteri(z,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(z,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ye=0;Ye<Q;Ye++)z===i.TEXTURE_3D||z===i.TEXTURE_2D_ARRAY?i.texImage3D(Me,0,i.RGBA,1,1,se,0,i.RGBA,i.UNSIGNED_BYTE,Te):i.texImage2D(Me+Ye,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Te);return Se}let k={};k[i.TEXTURE_2D]=ue(i.TEXTURE_2D,i.TEXTURE_2D,1),k[i.TEXTURE_CUBE_MAP]=ue(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),k[i.TEXTURE_2D_ARRAY]=ue(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),k[i.TEXTURE_3D]=ue(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),B(i.DEPTH_TEST),a.setFunc(Is),re(!1),be(fu),B(i.CULL_FACE),C(Si);function B(z){u[z]!==!0&&(i.enable(z),u[z]=!0)}function Y(z){u[z]!==!1&&(i.disable(z),u[z]=!1)}function de(z,Me){return h[z]!==Me?(i.bindFramebuffer(z,Me),h[z]=Me,z===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=Me),z===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=Me),!0):!1}function me(z,Me){let Q=f,se=!1;if(z){Q=d.get(Me),Q===void 0&&(Q=[],d.set(Me,Q));let Te=z.textures;if(Q.length!==Te.length||Q[0]!==i.COLOR_ATTACHMENT0){for(let Se=0,Ye=Te.length;Se<Ye;Se++)Q[Se]=i.COLOR_ATTACHMENT0+Se;Q.length=Te.length,se=!0}}else Q[0]!==i.BACK&&(Q[0]=i.BACK,se=!0);se&&i.drawBuffers(Q)}function ge(z){return m!==z?(i.useProgram(z),m=z,!0):!1}let J={[zi]:i.FUNC_ADD,[Zf]:i.FUNC_SUBTRACT,[jf]:i.FUNC_REVERSE_SUBTRACT};J[Jf]=i.MIN,J[Qf]=i.MAX;let oe={[ep]:i.ZERO,[tp]:i.ONE,[np]:i.SRC_COLOR,[Rl]:i.SRC_ALPHA,[lp]:i.SRC_ALPHA_SATURATE,[ap]:i.DST_COLOR,[sp]:i.DST_ALPHA,[ip]:i.ONE_MINUS_SRC_COLOR,[Cl]:i.ONE_MINUS_SRC_ALPHA,[op]:i.ONE_MINUS_DST_COLOR,[rp]:i.ONE_MINUS_DST_ALPHA,[cp]:i.CONSTANT_COLOR,[hp]:i.ONE_MINUS_CONSTANT_COLOR,[up]:i.CONSTANT_ALPHA,[dp]:i.ONE_MINUS_CONSTANT_ALPHA};function C(z,Me,Q,se,Te,Se,Ye,It,Vt,dt){if(z===Si){y===!0&&(Y(i.BLEND),y=!1);return}if(y===!1&&(B(i.BLEND),y=!0),z!==Kf){if(z!==_||dt!==v){if((p!==zi||g!==zi)&&(i.blendEquation(i.FUNC_ADD),p=zi,g=zi),dt)switch(z){case As:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case pu:i.blendFunc(i.ONE,i.ONE);break;case mu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case gu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}else switch(z){case As:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case pu:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case mu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case gu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}x=null,b=null,S=null,w=null,A.set(0,0,0),L=0,_=z,v=dt}return}Te=Te||Me,Se=Se||Q,Ye=Ye||se,(Me!==p||Te!==g)&&(i.blendEquationSeparate(J[Me],J[Te]),p=Me,g=Te),(Q!==x||se!==b||Se!==S||Ye!==w)&&(i.blendFuncSeparate(oe[Q],oe[se],oe[Se],oe[Ye]),x=Q,b=se,S=Se,w=Ye),(It.equals(A)===!1||Vt!==L)&&(i.blendColor(It.r,It.g,It.b,Vt),A.copy(It),L=Vt),_=z,v=!1}function Ae(z,Me){z.side===Rt?Y(i.CULL_FACE):B(i.CULL_FACE);let Q=z.side===en;Me&&(Q=!Q),re(Q),z.blending===As&&z.transparent===!1?C(Si):C(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),a.setFunc(z.depthFunc),a.setTest(z.depthTest),a.setMask(z.depthWrite),r.setMask(z.colorWrite);let se=z.stencilWrite;o.setTest(se),se&&(o.setMask(z.stencilWriteMask),o.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),o.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),Be(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?B(i.SAMPLE_ALPHA_TO_COVERAGE):Y(i.SAMPLE_ALPHA_TO_COVERAGE)}function re(z){M!==z&&(z?i.frontFace(i.CW):i.frontFace(i.CCW),M=z)}function be(z){z!==Yf?(B(i.CULL_FACE),z!==P&&(z===fu?i.cullFace(i.BACK):z===qf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Y(i.CULL_FACE),P=z}function _e(z){z!==U&&(F&&i.lineWidth(z),U=z)}function Be(z,Me,Q){z?(B(i.POLYGON_OFFSET_FILL),(N!==Me||D!==Q)&&(i.polygonOffset(Me,Q),N=Me,D=Q)):Y(i.POLYGON_OFFSET_FILL)}function Ee(z){z?B(i.SCISSOR_TEST):Y(i.SCISSOR_TEST)}function R(z){z===void 0&&(z=i.TEXTURE0+I-1),ae!==z&&(i.activeTexture(z),ae=z)}function T(z,Me,Q){Q===void 0&&(ae===null?Q=i.TEXTURE0+I-1:Q=ae);let se=ce[Q];se===void 0&&(se={type:void 0,texture:void 0},ce[Q]=se),(se.type!==z||se.texture!==Me)&&(ae!==Q&&(i.activeTexture(Q),ae=Q),i.bindTexture(z,Me||k[z]),se.type=z,se.texture=Me)}function X(){let z=ce[ae];z!==void 0&&z.type!==void 0&&(i.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function ne(){try{i.compressedTexImage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function le(){try{i.compressedTexImage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function ie(){try{i.texSubImage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Le(){try{i.texSubImage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function ve(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Re(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function nt(){try{i.texStorage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function pe(){try{i.texStorage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Ce(){try{i.texImage2D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function ze(){try{i.texImage3D.apply(i,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Xe(z){Qe.equals(z)===!1&&(i.scissor(z.x,z.y,z.z,z.w),Qe.copy(z))}function Pe(z){ee.equals(z)===!1&&(i.viewport(z.x,z.y,z.z,z.w),ee.copy(z))}function ot(z,Me){let Q=c.get(Me);Q===void 0&&(Q=new WeakMap,c.set(Me,Q));let se=Q.get(z);se===void 0&&(se=i.getUniformBlockIndex(Me,z.name),Q.set(z,se))}function je(z,Me){let se=c.get(Me).get(z);l.get(Me)!==se&&(i.uniformBlockBinding(Me,se,z.__bindingPointIndex),l.set(Me,se))}function yt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},ae=null,ce={},h={},d=new WeakMap,f=[],m=null,y=!1,_=null,p=null,x=null,b=null,g=null,S=null,w=null,A=new He(0,0,0),L=0,v=!1,M=null,P=null,U=null,N=null,D=null,Qe.set(0,0,i.canvas.width,i.canvas.height),ee.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:B,disable:Y,bindFramebuffer:de,drawBuffers:me,useProgram:ge,setBlending:C,setMaterial:Ae,setFlipSided:re,setCullFace:be,setLineWidth:_e,setPolygonOffset:Be,setScissorTest:Ee,activeTexture:R,bindTexture:T,unbindTexture:X,compressedTexImage2D:ne,compressedTexImage3D:le,texImage2D:Ce,texImage3D:ze,updateUBOMapping:ot,uniformBlockBinding:je,texStorage2D:nt,texStorage3D:pe,texSubImage2D:ie,texSubImage3D:Le,compressedTexSubImage2D:ve,compressedTexSubImage3D:Re,scissor:Xe,viewport:Pe,reset:yt}}function hd(i,e,t,n){let s=Hy(n);switch(t){case Gd:return i*e;case Vd:return i*e;case Wd:return i*e*2;case nh:return i*e/s.components*s.byteLength;case ih:return i*e/s.components*s.byteLength;case Xd:return i*e*2/s.components*s.byteLength;case sh:return i*e*2/s.components*s.byteLength;case zd:return i*e*3/s.components*s.byteLength;case fn:return i*e*4/s.components*s.byteLength;case rh:return i*e*4/s.components*s.byteLength;case Ca:case Pa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ia:case La:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Hl:case zl:return Math.max(i,16)*Math.max(e,8)/4;case Bl:case Gl:return Math.max(i,8)*Math.max(e,8)/2;case Vl:case Wl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Xl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case $l:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Yl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ql:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Kl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Zl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case jl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Jl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Ql:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ec:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case tc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case nc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case ic:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case sc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case rc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Da:case ac:case oc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case $d:case lc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case cc:case hc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Hy(i){switch(i){case ii:case kd:return{byteLength:1,components:1};case mr:case Bd:case Lr:return{byteLength:2,components:1};case eh:case th:return{byteLength:2,components:4};case $i:case Qc:case An:return{byteLength:4,components:1};case Hd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Gy(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new he,u=new WeakMap,h,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,T){return f?new OffscreenCanvas(R,T):gr("canvas")}function y(R,T,X){let ne=1,le=Ee(R);if((le.width>X||le.height>X)&&(ne=X/Math.max(le.width,le.height)),ne<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let ie=Math.floor(ne*le.width),Le=Math.floor(ne*le.height);h===void 0&&(h=m(ie,Le));let ve=T?m(ie,Le):h;return ve.width=ie,ve.height=Le,ve.getContext("2d").drawImage(R,0,0,ie,Le),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+le.width+"x"+le.height+") to ("+ie+"x"+Le+")."),ve}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+le.width+"x"+le.height+")."),R;return R}function _(R){return R.generateMipmaps}function p(R){i.generateMipmap(R)}function x(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(R,T,X,ne,le=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ie=T;if(T===i.RED&&(X===i.FLOAT&&(ie=i.R32F),X===i.HALF_FLOAT&&(ie=i.R16F),X===i.UNSIGNED_BYTE&&(ie=i.R8)),T===i.RED_INTEGER&&(X===i.UNSIGNED_BYTE&&(ie=i.R8UI),X===i.UNSIGNED_SHORT&&(ie=i.R16UI),X===i.UNSIGNED_INT&&(ie=i.R32UI),X===i.BYTE&&(ie=i.R8I),X===i.SHORT&&(ie=i.R16I),X===i.INT&&(ie=i.R32I)),T===i.RG&&(X===i.FLOAT&&(ie=i.RG32F),X===i.HALF_FLOAT&&(ie=i.RG16F),X===i.UNSIGNED_BYTE&&(ie=i.RG8)),T===i.RG_INTEGER&&(X===i.UNSIGNED_BYTE&&(ie=i.RG8UI),X===i.UNSIGNED_SHORT&&(ie=i.RG16UI),X===i.UNSIGNED_INT&&(ie=i.RG32UI),X===i.BYTE&&(ie=i.RG8I),X===i.SHORT&&(ie=i.RG16I),X===i.INT&&(ie=i.RG32I)),T===i.RGB_INTEGER&&(X===i.UNSIGNED_BYTE&&(ie=i.RGB8UI),X===i.UNSIGNED_SHORT&&(ie=i.RGB16UI),X===i.UNSIGNED_INT&&(ie=i.RGB32UI),X===i.BYTE&&(ie=i.RGB8I),X===i.SHORT&&(ie=i.RGB16I),X===i.INT&&(ie=i.RGB32I)),T===i.RGBA_INTEGER&&(X===i.UNSIGNED_BYTE&&(ie=i.RGBA8UI),X===i.UNSIGNED_SHORT&&(ie=i.RGBA16UI),X===i.UNSIGNED_INT&&(ie=i.RGBA32UI),X===i.BYTE&&(ie=i.RGBA8I),X===i.SHORT&&(ie=i.RGBA16I),X===i.INT&&(ie=i.RGBA32I)),T===i.RGB&&X===i.UNSIGNED_INT_5_9_9_9_REV&&(ie=i.RGB9_E5),T===i.RGBA){let Le=le?Mo:it.getTransfer(ne);X===i.FLOAT&&(ie=i.RGBA32F),X===i.HALF_FLOAT&&(ie=i.RGBA16F),X===i.UNSIGNED_BYTE&&(ie=Le===mt?i.SRGB8_ALPHA8:i.RGBA8),X===i.UNSIGNED_SHORT_4_4_4_4&&(ie=i.RGBA4),X===i.UNSIGNED_SHORT_5_5_5_1&&(ie=i.RGB5_A1)}return(ie===i.R16F||ie===i.R32F||ie===i.RG16F||ie===i.RG32F||ie===i.RGBA16F||ie===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ie}function g(R,T){let X;return R?T===null||T===$i||T===Ns?X=i.DEPTH24_STENCIL8:T===An?X=i.DEPTH32F_STENCIL8:T===mr&&(X=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===$i||T===Ns?X=i.DEPTH_COMPONENT24:T===An?X=i.DEPTH_COMPONENT32F:T===mr&&(X=i.DEPTH_COMPONENT16),X}function S(R,T){return _(R)===!0||R.isFramebufferTexture&&R.minFilter!==$t&&R.minFilter!==Qt?Math.log2(Math.max(T.width,T.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?T.mipmaps.length:1}function w(R){let T=R.target;T.removeEventListener("dispose",w),L(T),T.isVideoTexture&&u.delete(T)}function A(R){let T=R.target;T.removeEventListener("dispose",A),M(T)}function L(R){let T=n.get(R);if(T.__webglInit===void 0)return;let X=R.source,ne=d.get(X);if(ne){let le=ne[T.__cacheKey];le.usedTimes--,le.usedTimes===0&&v(R),Object.keys(ne).length===0&&d.delete(X)}n.remove(R)}function v(R){let T=n.get(R);i.deleteTexture(T.__webglTexture);let X=R.source,ne=d.get(X);delete ne[T.__cacheKey],a.memory.textures--}function M(R){let T=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(T.__webglFramebuffer[ne]))for(let le=0;le<T.__webglFramebuffer[ne].length;le++)i.deleteFramebuffer(T.__webglFramebuffer[ne][le]);else i.deleteFramebuffer(T.__webglFramebuffer[ne]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[ne])}else{if(Array.isArray(T.__webglFramebuffer))for(let ne=0;ne<T.__webglFramebuffer.length;ne++)i.deleteFramebuffer(T.__webglFramebuffer[ne]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let ne=0;ne<T.__webglColorRenderbuffer.length;ne++)T.__webglColorRenderbuffer[ne]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[ne]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let X=R.textures;for(let ne=0,le=X.length;ne<le;ne++){let ie=n.get(X[ne]);ie.__webglTexture&&(i.deleteTexture(ie.__webglTexture),a.memory.textures--),n.remove(X[ne])}n.remove(R)}let P=0;function U(){P=0}function N(){let R=P;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),P+=1,R}function D(R){let T=[];return T.push(R.wrapS),T.push(R.wrapT),T.push(R.wrapR||0),T.push(R.magFilter),T.push(R.minFilter),T.push(R.anisotropy),T.push(R.internalFormat),T.push(R.format),T.push(R.type),T.push(R.generateMipmaps),T.push(R.premultiplyAlpha),T.push(R.flipY),T.push(R.unpackAlignment),T.push(R.colorSpace),T.join()}function I(R,T){let X=n.get(R);if(R.isVideoTexture&&_e(R),R.isRenderTargetTexture===!1&&R.version>0&&X.__version!==R.version){let ne=R.image;if(ne===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ee(X,R,T);return}}t.bindTexture(i.TEXTURE_2D,X.__webglTexture,i.TEXTURE0+T)}function F(R,T){let X=n.get(R);if(R.version>0&&X.__version!==R.version){ee(X,R,T);return}t.bindTexture(i.TEXTURE_2D_ARRAY,X.__webglTexture,i.TEXTURE0+T)}function $(R,T){let X=n.get(R);if(R.version>0&&X.__version!==R.version){ee(X,R,T);return}t.bindTexture(i.TEXTURE_3D,X.__webglTexture,i.TEXTURE0+T)}function G(R,T){let X=n.get(R);if(R.version>0&&X.__version!==R.version){ue(X,R,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,X.__webglTexture,i.TEXTURE0+T)}let ae={[Xi]:i.REPEAT,[ei]:i.CLAMP_TO_EDGE,[pr]:i.MIRRORED_REPEAT},ce={[$t]:i.NEAREST,[Jc]:i.NEAREST_MIPMAP_NEAREST,[Ms]:i.NEAREST_MIPMAP_LINEAR,[Qt]:i.LINEAR,[lr]:i.LINEAR_MIPMAP_NEAREST,[Nn]:i.LINEAR_MIPMAP_LINEAR},fe={[Cp]:i.NEVER,[Op]:i.ALWAYS,[Pp]:i.LESS,[Kd]:i.LEQUAL,[Ip]:i.EQUAL,[Np]:i.GEQUAL,[Lp]:i.GREATER,[Dp]:i.NOTEQUAL};function Ie(R,T){if(T.type===An&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===Qt||T.magFilter===lr||T.magFilter===Ms||T.magFilter===Nn||T.minFilter===Qt||T.minFilter===lr||T.minFilter===Ms||T.minFilter===Nn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,ae[T.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,ae[T.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,ae[T.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,ce[T.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,ce[T.minFilter]),T.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,fe[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===$t||T.minFilter!==Ms&&T.minFilter!==Nn||T.type===An&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let X=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function Qe(R,T){let X=!1;R.__webglInit===void 0&&(R.__webglInit=!0,T.addEventListener("dispose",w));let ne=T.source,le=d.get(ne);le===void 0&&(le={},d.set(ne,le));let ie=D(T);if(ie!==R.__cacheKey){le[ie]===void 0&&(le[ie]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,X=!0),le[ie].usedTimes++;let Le=le[R.__cacheKey];Le!==void 0&&(le[R.__cacheKey].usedTimes--,Le.usedTimes===0&&v(T)),R.__cacheKey=ie,R.__webglTexture=le[ie].texture}return X}function ee(R,T,X){let ne=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(ne=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(ne=i.TEXTURE_3D);let le=Qe(R,T),ie=T.source;t.bindTexture(ne,R.__webglTexture,i.TEXTURE0+X);let Le=n.get(ie);if(ie.version!==Le.__version||le===!0){t.activeTexture(i.TEXTURE0+X);let ve=it.getPrimaries(it.workingColorSpace),Re=T.colorSpace===bi?null:it.getPrimaries(T.colorSpace),nt=T.colorSpace===bi||ve===Re?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,nt);let pe=y(T.image,!1,s.maxTextureSize);pe=Be(T,pe);let Ce=r.convert(T.format,T.colorSpace),ze=r.convert(T.type),Xe=b(T.internalFormat,Ce,ze,T.colorSpace,T.isVideoTexture);Ie(ne,T);let Pe,ot=T.mipmaps,je=T.isVideoTexture!==!0,yt=Le.__version===void 0||le===!0,z=ie.dataReady,Me=S(T,pe);if(T.isDepthTexture)Xe=g(T.format===Os,T.type),yt&&(je?t.texStorage2D(i.TEXTURE_2D,1,Xe,pe.width,pe.height):t.texImage2D(i.TEXTURE_2D,0,Xe,pe.width,pe.height,0,Ce,ze,null));else if(T.isDataTexture)if(ot.length>0){je&&yt&&t.texStorage2D(i.TEXTURE_2D,Me,Xe,ot[0].width,ot[0].height);for(let Q=0,se=ot.length;Q<se;Q++)Pe=ot[Q],je?z&&t.texSubImage2D(i.TEXTURE_2D,Q,0,0,Pe.width,Pe.height,Ce,ze,Pe.data):t.texImage2D(i.TEXTURE_2D,Q,Xe,Pe.width,Pe.height,0,Ce,ze,Pe.data);T.generateMipmaps=!1}else je?(yt&&t.texStorage2D(i.TEXTURE_2D,Me,Xe,pe.width,pe.height),z&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,pe.width,pe.height,Ce,ze,pe.data)):t.texImage2D(i.TEXTURE_2D,0,Xe,pe.width,pe.height,0,Ce,ze,pe.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){je&&yt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Me,Xe,ot[0].width,ot[0].height,pe.depth);for(let Q=0,se=ot.length;Q<se;Q++)if(Pe=ot[Q],T.format!==fn)if(Ce!==null)if(je){if(z)if(T.layerUpdates.size>0){let Te=hd(Pe.width,Pe.height,T.format,T.type);for(let Se of T.layerUpdates){let Ye=Pe.data.subarray(Se*Te/Pe.data.BYTES_PER_ELEMENT,(Se+1)*Te/Pe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,Se,Pe.width,Pe.height,1,Ce,Ye)}T.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,0,Pe.width,Pe.height,pe.depth,Ce,Pe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Q,Xe,Pe.width,Pe.height,pe.depth,0,Pe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else je?z&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,0,Pe.width,Pe.height,pe.depth,Ce,ze,Pe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,Q,Xe,Pe.width,Pe.height,pe.depth,0,Ce,ze,Pe.data)}else{je&&yt&&t.texStorage2D(i.TEXTURE_2D,Me,Xe,ot[0].width,ot[0].height);for(let Q=0,se=ot.length;Q<se;Q++)Pe=ot[Q],T.format!==fn?Ce!==null?je?z&&t.compressedTexSubImage2D(i.TEXTURE_2D,Q,0,0,Pe.width,Pe.height,Ce,Pe.data):t.compressedTexImage2D(i.TEXTURE_2D,Q,Xe,Pe.width,Pe.height,0,Pe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):je?z&&t.texSubImage2D(i.TEXTURE_2D,Q,0,0,Pe.width,Pe.height,Ce,ze,Pe.data):t.texImage2D(i.TEXTURE_2D,Q,Xe,Pe.width,Pe.height,0,Ce,ze,Pe.data)}else if(T.isDataArrayTexture)if(je){if(yt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Me,Xe,pe.width,pe.height,pe.depth),z)if(T.layerUpdates.size>0){let Q=hd(pe.width,pe.height,T.format,T.type);for(let se of T.layerUpdates){let Te=pe.data.subarray(se*Q/pe.data.BYTES_PER_ELEMENT,(se+1)*Q/pe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,se,pe.width,pe.height,1,Ce,ze,Te)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,pe.width,pe.height,pe.depth,Ce,ze,pe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Xe,pe.width,pe.height,pe.depth,0,Ce,ze,pe.data);else if(T.isData3DTexture)je?(yt&&t.texStorage3D(i.TEXTURE_3D,Me,Xe,pe.width,pe.height,pe.depth),z&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,pe.width,pe.height,pe.depth,Ce,ze,pe.data)):t.texImage3D(i.TEXTURE_3D,0,Xe,pe.width,pe.height,pe.depth,0,Ce,ze,pe.data);else if(T.isFramebufferTexture){if(yt)if(je)t.texStorage2D(i.TEXTURE_2D,Me,Xe,pe.width,pe.height);else{let Q=pe.width,se=pe.height;for(let Te=0;Te<Me;Te++)t.texImage2D(i.TEXTURE_2D,Te,Xe,Q,se,0,Ce,ze,null),Q>>=1,se>>=1}}else if(ot.length>0){if(je&&yt){let Q=Ee(ot[0]);t.texStorage2D(i.TEXTURE_2D,Me,Xe,Q.width,Q.height)}for(let Q=0,se=ot.length;Q<se;Q++)Pe=ot[Q],je?z&&t.texSubImage2D(i.TEXTURE_2D,Q,0,0,Ce,ze,Pe):t.texImage2D(i.TEXTURE_2D,Q,Xe,Ce,ze,Pe);T.generateMipmaps=!1}else if(je){if(yt){let Q=Ee(pe);t.texStorage2D(i.TEXTURE_2D,Me,Xe,Q.width,Q.height)}z&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ce,ze,pe)}else t.texImage2D(i.TEXTURE_2D,0,Xe,Ce,ze,pe);_(T)&&p(ne),Le.__version=ie.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function ue(R,T,X){if(T.image.length!==6)return;let ne=Qe(R,T),le=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+X);let ie=n.get(le);if(le.version!==ie.__version||ne===!0){t.activeTexture(i.TEXTURE0+X);let Le=it.getPrimaries(it.workingColorSpace),ve=T.colorSpace===bi?null:it.getPrimaries(T.colorSpace),Re=T.colorSpace===bi||Le===ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Re);let nt=T.isCompressedTexture||T.image[0].isCompressedTexture,pe=T.image[0]&&T.image[0].isDataTexture,Ce=[];for(let se=0;se<6;se++)!nt&&!pe?Ce[se]=y(T.image[se],!0,s.maxCubemapSize):Ce[se]=pe?T.image[se].image:T.image[se],Ce[se]=Be(T,Ce[se]);let ze=Ce[0],Xe=r.convert(T.format,T.colorSpace),Pe=r.convert(T.type),ot=b(T.internalFormat,Xe,Pe,T.colorSpace),je=T.isVideoTexture!==!0,yt=ie.__version===void 0||ne===!0,z=le.dataReady,Me=S(T,ze);Ie(i.TEXTURE_CUBE_MAP,T);let Q;if(nt){je&&yt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Me,ot,ze.width,ze.height);for(let se=0;se<6;se++){Q=Ce[se].mipmaps;for(let Te=0;Te<Q.length;Te++){let Se=Q[Te];T.format!==fn?Xe!==null?je?z&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,Te,0,0,Se.width,Se.height,Xe,Se.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,Te,ot,Se.width,Se.height,0,Se.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):je?z&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,Te,0,0,Se.width,Se.height,Xe,Pe,Se.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,Te,ot,Se.width,Se.height,0,Xe,Pe,Se.data)}}}else{if(Q=T.mipmaps,je&&yt){Q.length>0&&Me++;let se=Ee(Ce[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Me,ot,se.width,se.height)}for(let se=0;se<6;se++)if(pe){je?z&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,Ce[se].width,Ce[se].height,Xe,Pe,Ce[se].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,ot,Ce[se].width,Ce[se].height,0,Xe,Pe,Ce[se].data);for(let Te=0;Te<Q.length;Te++){let Ye=Q[Te].image[se].image;je?z&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,Te+1,0,0,Ye.width,Ye.height,Xe,Pe,Ye.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,Te+1,ot,Ye.width,Ye.height,0,Xe,Pe,Ye.data)}}else{je?z&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,0,0,Xe,Pe,Ce[se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,0,ot,Xe,Pe,Ce[se]);for(let Te=0;Te<Q.length;Te++){let Se=Q[Te];je?z&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,Te+1,0,0,Xe,Pe,Se.image[se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+se,Te+1,ot,Xe,Pe,Se.image[se])}}}_(T)&&p(i.TEXTURE_CUBE_MAP),ie.__version=le.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function k(R,T,X,ne,le,ie){let Le=r.convert(X.format,X.colorSpace),ve=r.convert(X.type),Re=b(X.internalFormat,Le,ve,X.colorSpace),nt=n.get(T),pe=n.get(X);if(pe.__renderTarget=T,!nt.__hasExternalTextures){let Ce=Math.max(1,T.width>>ie),ze=Math.max(1,T.height>>ie);le===i.TEXTURE_3D||le===i.TEXTURE_2D_ARRAY?t.texImage3D(le,ie,Re,Ce,ze,T.depth,0,Le,ve,null):t.texImage2D(le,ie,Re,Ce,ze,0,Le,ve,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),be(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ne,le,pe.__webglTexture,0,re(T)):(le===i.TEXTURE_2D||le>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&le<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ne,le,pe.__webglTexture,ie),t.bindFramebuffer(i.FRAMEBUFFER,null)}function B(R,T,X){if(i.bindRenderbuffer(i.RENDERBUFFER,R),T.depthBuffer){let ne=T.depthTexture,le=ne&&ne.isDepthTexture?ne.type:null,ie=g(T.stencilBuffer,le),Le=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ve=re(T);be(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ve,ie,T.width,T.height):X?i.renderbufferStorageMultisample(i.RENDERBUFFER,ve,ie,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,ie,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Le,i.RENDERBUFFER,R)}else{let ne=T.textures;for(let le=0;le<ne.length;le++){let ie=ne[le],Le=r.convert(ie.format,ie.colorSpace),ve=r.convert(ie.type),Re=b(ie.internalFormat,Le,ve,ie.colorSpace),nt=re(T);X&&be(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt,Re,T.width,T.height):be(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt,Re,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,Re,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Y(R,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ne=n.get(T.depthTexture);ne.__renderTarget=T,(!ne.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),I(T.depthTexture,0);let le=ne.__webglTexture,ie=re(T);if(T.depthTexture.format===Rs)be(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,le,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,le,0);else if(T.depthTexture.format===Os)be(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,le,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,le,0);else throw new Error("Unknown depthTexture format")}function de(R){let T=n.get(R),X=R.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==R.depthTexture){let ne=R.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),ne){let le=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,ne.removeEventListener("dispose",le)};ne.addEventListener("dispose",le),T.__depthDisposeCallback=le}T.__boundDepthTexture=ne}if(R.depthTexture&&!T.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");Y(T.__webglFramebuffer,R)}else if(X){T.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[ne]),T.__webglDepthbuffer[ne]===void 0)T.__webglDepthbuffer[ne]=i.createRenderbuffer(),B(T.__webglDepthbuffer[ne],R,!1);else{let le=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=T.__webglDepthbuffer[ne];i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,ie)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),B(T.__webglDepthbuffer,R,!1);else{let ne=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,le)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function me(R,T,X){let ne=n.get(R);T!==void 0&&k(ne.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),X!==void 0&&de(R)}function ge(R){let T=R.texture,X=n.get(R),ne=n.get(T);R.addEventListener("dispose",A);let le=R.textures,ie=R.isWebGLCubeRenderTarget===!0,Le=le.length>1;if(Le||(ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture()),ne.__version=T.version,a.memory.textures++),ie){X.__webglFramebuffer=[];for(let ve=0;ve<6;ve++)if(T.mipmaps&&T.mipmaps.length>0){X.__webglFramebuffer[ve]=[];for(let Re=0;Re<T.mipmaps.length;Re++)X.__webglFramebuffer[ve][Re]=i.createFramebuffer()}else X.__webglFramebuffer[ve]=i.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){X.__webglFramebuffer=[];for(let ve=0;ve<T.mipmaps.length;ve++)X.__webglFramebuffer[ve]=i.createFramebuffer()}else X.__webglFramebuffer=i.createFramebuffer();if(Le)for(let ve=0,Re=le.length;ve<Re;ve++){let nt=n.get(le[ve]);nt.__webglTexture===void 0&&(nt.__webglTexture=i.createTexture(),a.memory.textures++)}if(R.samples>0&&be(R)===!1){X.__webglMultisampledFramebuffer=i.createFramebuffer(),X.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let ve=0;ve<le.length;ve++){let Re=le[ve];X.__webglColorRenderbuffer[ve]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,X.__webglColorRenderbuffer[ve]);let nt=r.convert(Re.format,Re.colorSpace),pe=r.convert(Re.type),Ce=b(Re.internalFormat,nt,pe,Re.colorSpace,R.isXRRenderTarget===!0),ze=re(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,ze,Ce,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ve,i.RENDERBUFFER,X.__webglColorRenderbuffer[ve])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(X.__webglDepthRenderbuffer=i.createRenderbuffer(),B(X.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ie){t.bindTexture(i.TEXTURE_CUBE_MAP,ne.__webglTexture),Ie(i.TEXTURE_CUBE_MAP,T);for(let ve=0;ve<6;ve++)if(T.mipmaps&&T.mipmaps.length>0)for(let Re=0;Re<T.mipmaps.length;Re++)k(X.__webglFramebuffer[ve][Re],R,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Re);else k(X.__webglFramebuffer[ve],R,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0);_(T)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Le){for(let ve=0,Re=le.length;ve<Re;ve++){let nt=le[ve],pe=n.get(nt);t.bindTexture(i.TEXTURE_2D,pe.__webglTexture),Ie(i.TEXTURE_2D,nt),k(X.__webglFramebuffer,R,nt,i.COLOR_ATTACHMENT0+ve,i.TEXTURE_2D,0),_(nt)&&p(i.TEXTURE_2D)}t.unbindTexture()}else{let ve=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ve=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ve,ne.__webglTexture),Ie(ve,T),T.mipmaps&&T.mipmaps.length>0)for(let Re=0;Re<T.mipmaps.length;Re++)k(X.__webglFramebuffer[Re],R,T,i.COLOR_ATTACHMENT0,ve,Re);else k(X.__webglFramebuffer,R,T,i.COLOR_ATTACHMENT0,ve,0);_(T)&&p(ve),t.unbindTexture()}R.depthBuffer&&de(R)}function J(R){let T=R.textures;for(let X=0,ne=T.length;X<ne;X++){let le=T[X];if(_(le)){let ie=x(R),Le=n.get(le).__webglTexture;t.bindTexture(ie,Le),p(ie),t.unbindTexture()}}}let oe=[],C=[];function Ae(R){if(R.samples>0){if(be(R)===!1){let T=R.textures,X=R.width,ne=R.height,le=i.COLOR_BUFFER_BIT,ie=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Le=n.get(R),ve=T.length>1;if(ve)for(let Re=0;Re<T.length;Re++)t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Le.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Le.__webglFramebuffer);for(let Re=0;Re<T.length;Re++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(le|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(le|=i.STENCIL_BUFFER_BIT)),ve){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Le.__webglColorRenderbuffer[Re]);let nt=n.get(T[Re]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,nt,0)}i.blitFramebuffer(0,0,X,ne,0,0,X,ne,le,i.NEAREST),l===!0&&(oe.length=0,C.length=0,oe.push(i.COLOR_ATTACHMENT0+Re),R.depthBuffer&&R.resolveDepthBuffer===!1&&(oe.push(ie),C.push(ie),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,C)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,oe))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ve)for(let Re=0;Re<T.length;Re++){t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.RENDERBUFFER,Le.__webglColorRenderbuffer[Re]);let nt=n.get(T[Re]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Le.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Re,i.TEXTURE_2D,nt,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Le.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){let T=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function re(R){return Math.min(s.maxSamples,R.samples)}function be(R){let T=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function _e(R){let T=a.render.frame;u.get(R)!==T&&(u.set(R,T),R.update())}function Be(R,T){let X=R.colorSpace,ne=R.format,le=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||X!==Yt&&X!==bi&&(it.getTransfer(X)===mt?(ne!==fn||le!==ii)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),T}function Ee(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=U,this.setTexture2D=I,this.setTexture2DArray=F,this.setTexture3D=$,this.setTextureCube=G,this.rebindTextures=me,this.setupRenderTarget=ge,this.updateRenderTargetMipmap=J,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=de,this.setupFrameBufferTexture=k,this.useMultisampledRTT=be}function zy(i,e){function t(n,s=bi){let r,a=it.getTransfer(s);if(n===ii)return i.UNSIGNED_BYTE;if(n===eh)return i.UNSIGNED_SHORT_4_4_4_4;if(n===th)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Hd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===kd)return i.BYTE;if(n===Bd)return i.SHORT;if(n===mr)return i.UNSIGNED_SHORT;if(n===Qc)return i.INT;if(n===$i)return i.UNSIGNED_INT;if(n===An)return i.FLOAT;if(n===Lr)return i.HALF_FLOAT;if(n===Gd)return i.ALPHA;if(n===zd)return i.RGB;if(n===fn)return i.RGBA;if(n===Vd)return i.LUMINANCE;if(n===Wd)return i.LUMINANCE_ALPHA;if(n===Rs)return i.DEPTH_COMPONENT;if(n===Os)return i.DEPTH_STENCIL;if(n===nh)return i.RED;if(n===ih)return i.RED_INTEGER;if(n===Xd)return i.RG;if(n===sh)return i.RG_INTEGER;if(n===rh)return i.RGBA_INTEGER;if(n===Ca||n===Pa||n===Ia||n===La)if(a===mt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ca)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===La)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ca)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Pa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===La)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Bl||n===Hl||n===Gl||n===zl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Bl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Hl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Gl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===zl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Vl||n===Wl||n===Xl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Vl||n===Wl)return a===mt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Xl)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===$l||n===Yl||n===ql||n===Kl||n===Zl||n===jl||n===Jl||n===Ql||n===ec||n===tc||n===nc||n===ic||n===sc||n===rc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===$l)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Yl)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ql)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Kl)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Zl)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===jl)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Jl)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ql)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ec)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===tc)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===nc)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ic)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===sc)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===rc)return a===mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Da||n===ac||n===oc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Da)return a===mt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ac)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===oc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===$d||n===lc||n===cc||n===hc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Da)return r.COMPRESSED_RED_RGTC1_EXT;if(n===lc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===cc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===hc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ns?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Tc=class extends Nt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},Ze=class extends Pt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Vy={type:"move"},ur=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ze,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ze,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ze,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let y of e.hand.values()){let _=t.getJointPose(y,n),p=this._getHandJoint(c,y);_!==null&&(p.matrix.fromArray(_.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=_.radius),p.visible=_!==null}let u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Vy)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ze;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Wy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Xy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Ec=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new Gt,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Fn({vertexShader:Wy,fragmentShader:Xy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Fe(new Rn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ac=class extends On{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,m=null,y=new Ec,_=t.getContextAttributes(),p=null,x=null,b=[],g=[],S=new he,w=null,A=new Nt;A.viewport=new ct;let L=new Nt;L.viewport=new ct;let v=[A,L],M=new Tc,P=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ee){let ue=b[ee];return ue===void 0&&(ue=new ur,b[ee]=ue),ue.getTargetRaySpace()},this.getControllerGrip=function(ee){let ue=b[ee];return ue===void 0&&(ue=new ur,b[ee]=ue),ue.getGripSpace()},this.getHand=function(ee){let ue=b[ee];return ue===void 0&&(ue=new ur,b[ee]=ue),ue.getHandSpace()};function N(ee){let ue=g.indexOf(ee.inputSource);if(ue===-1)return;let k=b[ue];k!==void 0&&(k.update(ee.inputSource,ee.frame,c||a),k.dispatchEvent({type:ee.type,data:ee.inputSource}))}function D(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",D),s.removeEventListener("inputsourceschange",I);for(let ee=0;ee<b.length;ee++){let ue=g[ee];ue!==null&&(g[ee]=null,b[ee].disconnect(ue))}P=null,U=null,y.reset(),e.setRenderTarget(p),f=null,d=null,h=null,s=null,x=null,Qe.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(S.width,S.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ee){r=ee,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ee){o=ee,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(ee){c=ee},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(ee){if(s=ee,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",D),s.addEventListener("inputsourceschange",I),_.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(S),s.renderState.layers===void 0){let ue={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ue),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new si(f.framebufferWidth,f.framebufferHeight,{format:fn,type:ii,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil})}else{let ue=null,k=null,B=null;_.depth&&(B=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ue=_.stencil?Os:Rs,k=_.stencil?Ns:$i);let Y={colorFormat:t.RGBA8,depthFormat:B,scaleFactor:r};h=new XRWebGLBinding(s,t),d=h.createProjectionLayer(Y),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new si(d.textureWidth,d.textureHeight,{format:fn,type:ii,depthTexture:new Va(d.textureWidth,d.textureHeight,k,void 0,void 0,void 0,void 0,void 0,void 0,ue),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Qe.setContext(s),Qe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return y.getDepthTexture()};function I(ee){for(let ue=0;ue<ee.removed.length;ue++){let k=ee.removed[ue],B=g.indexOf(k);B>=0&&(g[B]=null,b[B].disconnect(k))}for(let ue=0;ue<ee.added.length;ue++){let k=ee.added[ue],B=g.indexOf(k);if(B===-1){for(let de=0;de<b.length;de++)if(de>=g.length){g.push(k),B=de;break}else if(g[de]===null){g[de]=k,B=de;break}if(B===-1)break}let Y=b[B];Y&&Y.connect(k)}}let F=new O,$=new O;function G(ee,ue,k){F.setFromMatrixPosition(ue.matrixWorld),$.setFromMatrixPosition(k.matrixWorld);let B=F.distanceTo($),Y=ue.projectionMatrix.elements,de=k.projectionMatrix.elements,me=Y[14]/(Y[10]-1),ge=Y[14]/(Y[10]+1),J=(Y[9]+1)/Y[5],oe=(Y[9]-1)/Y[5],C=(Y[8]-1)/Y[0],Ae=(de[8]+1)/de[0],re=me*C,be=me*Ae,_e=B/(-C+Ae),Be=_e*-C;if(ue.matrixWorld.decompose(ee.position,ee.quaternion,ee.scale),ee.translateX(Be),ee.translateZ(_e),ee.matrixWorld.compose(ee.position,ee.quaternion,ee.scale),ee.matrixWorldInverse.copy(ee.matrixWorld).invert(),Y[10]===-1)ee.projectionMatrix.copy(ue.projectionMatrix),ee.projectionMatrixInverse.copy(ue.projectionMatrixInverse);else{let Ee=me+_e,R=ge+_e,T=re-Be,X=be+(B-Be),ne=J*ge/R*Ee,le=oe*ge/R*Ee;ee.projectionMatrix.makePerspective(T,X,ne,le,Ee,R),ee.projectionMatrixInverse.copy(ee.projectionMatrix).invert()}}function ae(ee,ue){ue===null?ee.matrixWorld.copy(ee.matrix):ee.matrixWorld.multiplyMatrices(ue.matrixWorld,ee.matrix),ee.matrixWorldInverse.copy(ee.matrixWorld).invert()}this.updateCamera=function(ee){if(s===null)return;let ue=ee.near,k=ee.far;y.texture!==null&&(y.depthNear>0&&(ue=y.depthNear),y.depthFar>0&&(k=y.depthFar)),M.near=L.near=A.near=ue,M.far=L.far=A.far=k,(P!==M.near||U!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),P=M.near,U=M.far),A.layers.mask=ee.layers.mask|2,L.layers.mask=ee.layers.mask|4,M.layers.mask=A.layers.mask|L.layers.mask;let B=ee.parent,Y=M.cameras;ae(M,B);for(let de=0;de<Y.length;de++)ae(Y[de],B);Y.length===2?G(M,A,L):M.projectionMatrix.copy(A.projectionMatrix),ce(ee,M,B)};function ce(ee,ue,k){k===null?ee.matrix.copy(ue.matrixWorld):(ee.matrix.copy(k.matrixWorld),ee.matrix.invert(),ee.matrix.multiply(ue.matrixWorld)),ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.updateMatrixWorld(!0),ee.projectionMatrix.copy(ue.projectionMatrix),ee.projectionMatrixInverse.copy(ue.projectionMatrixInverse),ee.isPerspectiveCamera&&(ee.fov=ks*2*Math.atan(1/ee.projectionMatrix.elements[5]),ee.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(ee){l=ee,d!==null&&(d.fixedFoveation=ee),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=ee)},this.hasDepthSensing=function(){return y.texture!==null},this.getDepthSensingMesh=function(){return y.getMesh(M)};let fe=null;function Ie(ee,ue){if(u=ue.getViewerPose(c||a),m=ue,u!==null){let k=u.views;f!==null&&(e.setRenderTargetFramebuffer(x,f.framebuffer),e.setRenderTarget(x));let B=!1;k.length!==M.cameras.length&&(M.cameras.length=0,B=!0);for(let de=0;de<k.length;de++){let me=k[de],ge=null;if(f!==null)ge=f.getViewport(me);else{let oe=h.getViewSubImage(d,me);ge=oe.viewport,de===0&&(e.setRenderTargetTextures(x,oe.colorTexture,d.ignoreDepthValues?void 0:oe.depthStencilTexture),e.setRenderTarget(x))}let J=v[de];J===void 0&&(J=new Nt,J.layers.enable(de),J.viewport=new ct,v[de]=J),J.matrix.fromArray(me.transform.matrix),J.matrix.decompose(J.position,J.quaternion,J.scale),J.projectionMatrix.fromArray(me.projectionMatrix),J.projectionMatrixInverse.copy(J.projectionMatrix).invert(),J.viewport.set(ge.x,ge.y,ge.width,ge.height),de===0&&(M.matrix.copy(J.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),B===!0&&M.cameras.push(J)}let Y=s.enabledFeatures;if(Y&&Y.includes("depth-sensing")){let de=h.getDepthInformation(k[0]);de&&de.isValid&&de.texture&&y.init(e,de,s.renderState)}}for(let k=0;k<b.length;k++){let B=g[k],Y=b[k];B!==null&&Y!==void 0&&Y.update(B,ue,c||a)}fe&&fe(ee,ue),ue.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ue}),m=null}let Qe=new Qd;Qe.setAnimationLoop(Ie),this.setAnimationLoop=function(ee){fe=ee},this.dispose=function(){}}},Hi=new Un,$y=new We;function Yy(i,e){function t(_,p){_.matrixAutoUpdate===!0&&_.updateMatrix(),p.value.copy(_.matrix)}function n(_,p){p.color.getRGB(_.fogColor.value,Jd(i)),p.isFog?(_.fogNear.value=p.near,_.fogFar.value=p.far):p.isFogExp2&&(_.fogDensity.value=p.density)}function s(_,p,x,b,g){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(_,p):p.isMeshToonMaterial?(r(_,p),h(_,p)):p.isMeshPhongMaterial?(r(_,p),u(_,p)):p.isMeshStandardMaterial?(r(_,p),d(_,p),p.isMeshPhysicalMaterial&&f(_,p,g)):p.isMeshMatcapMaterial?(r(_,p),m(_,p)):p.isMeshDepthMaterial?r(_,p):p.isMeshDistanceMaterial?(r(_,p),y(_,p)):p.isMeshNormalMaterial?r(_,p):p.isLineBasicMaterial?(a(_,p),p.isLineDashedMaterial&&o(_,p)):p.isPointsMaterial?l(_,p,x,b):p.isSpriteMaterial?c(_,p):p.isShadowMaterial?(_.color.value.copy(p.color),_.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(_,p){_.opacity.value=p.opacity,p.color&&_.diffuse.value.copy(p.color),p.emissive&&_.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(_.map.value=p.map,t(p.map,_.mapTransform)),p.alphaMap&&(_.alphaMap.value=p.alphaMap,t(p.alphaMap,_.alphaMapTransform)),p.bumpMap&&(_.bumpMap.value=p.bumpMap,t(p.bumpMap,_.bumpMapTransform),_.bumpScale.value=p.bumpScale,p.side===en&&(_.bumpScale.value*=-1)),p.normalMap&&(_.normalMap.value=p.normalMap,t(p.normalMap,_.normalMapTransform),_.normalScale.value.copy(p.normalScale),p.side===en&&_.normalScale.value.negate()),p.displacementMap&&(_.displacementMap.value=p.displacementMap,t(p.displacementMap,_.displacementMapTransform),_.displacementScale.value=p.displacementScale,_.displacementBias.value=p.displacementBias),p.emissiveMap&&(_.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,_.emissiveMapTransform)),p.specularMap&&(_.specularMap.value=p.specularMap,t(p.specularMap,_.specularMapTransform)),p.alphaTest>0&&(_.alphaTest.value=p.alphaTest);let x=e.get(p),b=x.envMap,g=x.envMapRotation;b&&(_.envMap.value=b,Hi.copy(g),Hi.x*=-1,Hi.y*=-1,Hi.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Hi.y*=-1,Hi.z*=-1),_.envMapRotation.value.setFromMatrix4($y.makeRotationFromEuler(Hi)),_.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,_.reflectivity.value=p.reflectivity,_.ior.value=p.ior,_.refractionRatio.value=p.refractionRatio),p.lightMap&&(_.lightMap.value=p.lightMap,_.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,_.lightMapTransform)),p.aoMap&&(_.aoMap.value=p.aoMap,_.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,_.aoMapTransform))}function a(_,p){_.diffuse.value.copy(p.color),_.opacity.value=p.opacity,p.map&&(_.map.value=p.map,t(p.map,_.mapTransform))}function o(_,p){_.dashSize.value=p.dashSize,_.totalSize.value=p.dashSize+p.gapSize,_.scale.value=p.scale}function l(_,p,x,b){_.diffuse.value.copy(p.color),_.opacity.value=p.opacity,_.size.value=p.size*x,_.scale.value=b*.5,p.map&&(_.map.value=p.map,t(p.map,_.uvTransform)),p.alphaMap&&(_.alphaMap.value=p.alphaMap,t(p.alphaMap,_.alphaMapTransform)),p.alphaTest>0&&(_.alphaTest.value=p.alphaTest)}function c(_,p){_.diffuse.value.copy(p.color),_.opacity.value=p.opacity,_.rotation.value=p.rotation,p.map&&(_.map.value=p.map,t(p.map,_.mapTransform)),p.alphaMap&&(_.alphaMap.value=p.alphaMap,t(p.alphaMap,_.alphaMapTransform)),p.alphaTest>0&&(_.alphaTest.value=p.alphaTest)}function u(_,p){_.specular.value.copy(p.specular),_.shininess.value=Math.max(p.shininess,1e-4)}function h(_,p){p.gradientMap&&(_.gradientMap.value=p.gradientMap)}function d(_,p){_.metalness.value=p.metalness,p.metalnessMap&&(_.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,_.metalnessMapTransform)),_.roughness.value=p.roughness,p.roughnessMap&&(_.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,_.roughnessMapTransform)),p.envMap&&(_.envMapIntensity.value=p.envMapIntensity)}function f(_,p,x){_.ior.value=p.ior,p.sheen>0&&(_.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),_.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(_.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,_.sheenColorMapTransform)),p.sheenRoughnessMap&&(_.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,_.sheenRoughnessMapTransform))),p.clearcoat>0&&(_.clearcoat.value=p.clearcoat,_.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(_.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,_.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(_.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,_.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(_.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,_.clearcoatNormalMapTransform),_.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===en&&_.clearcoatNormalScale.value.negate())),p.dispersion>0&&(_.dispersion.value=p.dispersion),p.iridescence>0&&(_.iridescence.value=p.iridescence,_.iridescenceIOR.value=p.iridescenceIOR,_.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],_.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(_.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,_.iridescenceMapTransform)),p.iridescenceThicknessMap&&(_.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,_.iridescenceThicknessMapTransform))),p.transmission>0&&(_.transmission.value=p.transmission,_.transmissionSamplerMap.value=x.texture,_.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(_.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,_.transmissionMapTransform)),_.thickness.value=p.thickness,p.thicknessMap&&(_.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,_.thicknessMapTransform)),_.attenuationDistance.value=p.attenuationDistance,_.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(_.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(_.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,_.anisotropyMapTransform))),_.specularIntensity.value=p.specularIntensity,_.specularColor.value.copy(p.specularColor),p.specularColorMap&&(_.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,_.specularColorMapTransform)),p.specularIntensityMap&&(_.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,_.specularIntensityMapTransform))}function m(_,p){p.matcap&&(_.matcap.value=p.matcap)}function y(_,p){let x=e.get(p).light;_.referencePosition.value.setFromMatrixPosition(x.matrixWorld),_.nearDistance.value=x.shadow.camera.near,_.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function qy(i,e,t,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,b){let g=b.program;n.uniformBlockBinding(x,g)}function c(x,b){let g=s[x.id];g===void 0&&(m(x),g=u(x),s[x.id]=g,x.addEventListener("dispose",_));let S=b.program;n.updateUBOMapping(x,S);let w=e.render.frame;r[x.id]!==w&&(d(x),r[x.id]=w)}function u(x){let b=h();x.__bindingPointIndex=b;let g=i.createBuffer(),S=x.__size,w=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,g),i.bufferData(i.UNIFORM_BUFFER,S,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,b,g),g}function h(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){let b=s[x.id],g=x.uniforms,S=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let w=0,A=g.length;w<A;w++){let L=Array.isArray(g[w])?g[w]:[g[w]];for(let v=0,M=L.length;v<M;v++){let P=L[v];if(f(P,w,v,S)===!0){let U=P.__offset,N=Array.isArray(P.value)?P.value:[P.value],D=0;for(let I=0;I<N.length;I++){let F=N[I],$=y(F);typeof F=="number"||typeof F=="boolean"?(P.__data[0]=F,i.bufferSubData(i.UNIFORM_BUFFER,U+D,P.__data)):F.isMatrix3?(P.__data[0]=F.elements[0],P.__data[1]=F.elements[1],P.__data[2]=F.elements[2],P.__data[3]=0,P.__data[4]=F.elements[3],P.__data[5]=F.elements[4],P.__data[6]=F.elements[5],P.__data[7]=0,P.__data[8]=F.elements[6],P.__data[9]=F.elements[7],P.__data[10]=F.elements[8],P.__data[11]=0):(F.toArray(P.__data,D),D+=$.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,U,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(x,b,g,S){let w=x.value,A=b+"_"+g;if(S[A]===void 0)return typeof w=="number"||typeof w=="boolean"?S[A]=w:S[A]=w.clone(),!0;{let L=S[A];if(typeof w=="number"||typeof w=="boolean"){if(L!==w)return S[A]=w,!0}else if(L.equals(w)===!1)return L.copy(w),!0}return!1}function m(x){let b=x.uniforms,g=0,S=16;for(let A=0,L=b.length;A<L;A++){let v=Array.isArray(b[A])?b[A]:[b[A]];for(let M=0,P=v.length;M<P;M++){let U=v[M],N=Array.isArray(U.value)?U.value:[U.value];for(let D=0,I=N.length;D<I;D++){let F=N[D],$=y(F),G=g%S,ae=G%$.boundary,ce=G+ae;g+=ae,ce!==0&&S-ce<$.storage&&(g+=S-ce),U.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=g,g+=$.storage}}}let w=g%S;return w>0&&(g+=S-w),x.__size=g,x.__cache={},this}function y(x){let b={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(b.boundary=4,b.storage=4):x.isVector2?(b.boundary=8,b.storage=8):x.isVector3||x.isColor?(b.boundary=16,b.storage=12):x.isVector4?(b.boundary=16,b.storage=16):x.isMatrix3?(b.boundary=48,b.storage=48):x.isMatrix4?(b.boundary=64,b.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),b}function _(x){let b=x.target;b.removeEventListener("dispose",_);let g=a.indexOf(b.__bindingPointIndex);a.splice(g,1),i.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function p(){for(let x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}var Wa=class{constructor(e={}){let{canvas:t=Jp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;let m=new Uint32Array(4),y=new Int32Array(4),_=null,p=null,x=[],b=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Tt,this.toneMapping=wi,this.toneMappingExposure=1;let g=this,S=!1,w=0,A=0,L=null,v=-1,M=null,P=new ct,U=new ct,N=null,D=new He(0),I=0,F=t.width,$=t.height,G=1,ae=null,ce=null,fe=new ct(0,0,F,$),Ie=new ct(0,0,F,$),Qe=!1,ee=new yr,ue=!1,k=!1,B=new We,Y=new We,de=new O,me=new ct,ge={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},J=!1;function oe(){return L===null?G:1}let C=n;function Ae(E,V){return t.getContext(E,V)}try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r170"),t.addEventListener("webglcontextlost",se,!1),t.addEventListener("webglcontextrestored",Te,!1),t.addEventListener("webglcontextcreationerror",Se,!1),C===null){let V="webgl2";if(C=Ae(V,E),C===null)throw Ae(V)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let re,be,_e,Be,Ee,R,T,X,ne,le,ie,Le,ve,Re,nt,pe,Ce,ze,Xe,Pe,ot,je,yt,z;function Me(){re=new h_(C),re.init(),je=new zy(C,re),be=new s_(C,re,e,je),_e=new By(C,re),be.reverseDepthBuffer&&d&&_e.buffers.depth.setReversed(!0),Be=new f_(C),Ee=new Ey,R=new Gy(C,re,_e,Ee,be,je,Be),T=new a_(g),X=new c_(g),ne=new vm(C),yt=new n_(C,ne),le=new u_(C,ne,Be,yt),ie=new m_(C,le,ne,Be),Xe=new p_(C,be,R),pe=new r_(Ee),Le=new Ty(g,T,X,re,be,yt,pe),ve=new Yy(g,Ee),Re=new Ry,nt=new Ny(re),ze=new t_(g,T,X,_e,ie,f,l),Ce=new Fy(g,ie,be),z=new qy(C,Be,be,_e),Pe=new i_(C,re,Be),ot=new d_(C,re,Be),Be.programs=Le.programs,g.capabilities=be,g.extensions=re,g.properties=Ee,g.renderLists=Re,g.shadowMap=Ce,g.state=_e,g.info=Be}Me();let Q=new Ac(g,C);this.xr=Q,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){let E=re.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=re.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(E){E!==void 0&&(G=E,this.setSize(F,$,!1))},this.getSize=function(E){return E.set(F,$)},this.setSize=function(E,V,q=!0){if(Q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=E,$=V,t.width=Math.floor(E*G),t.height=Math.floor(V*G),q===!0&&(t.style.width=E+"px",t.style.height=V+"px"),this.setViewport(0,0,E,V)},this.getDrawingBufferSize=function(E){return E.set(F*G,$*G).floor()},this.setDrawingBufferSize=function(E,V,q){F=E,$=V,G=q,t.width=Math.floor(E*q),t.height=Math.floor(V*q),this.setViewport(0,0,E,V)},this.getCurrentViewport=function(E){return E.copy(P)},this.getViewport=function(E){return E.copy(fe)},this.setViewport=function(E,V,q,K){E.isVector4?fe.set(E.x,E.y,E.z,E.w):fe.set(E,V,q,K),_e.viewport(P.copy(fe).multiplyScalar(G).round())},this.getScissor=function(E){return E.copy(Ie)},this.setScissor=function(E,V,q,K){E.isVector4?Ie.set(E.x,E.y,E.z,E.w):Ie.set(E,V,q,K),_e.scissor(U.copy(Ie).multiplyScalar(G).round())},this.getScissorTest=function(){return Qe},this.setScissorTest=function(E){_e.setScissorTest(Qe=E)},this.setOpaqueSort=function(E){ae=E},this.setTransparentSort=function(E){ce=E},this.getClearColor=function(E){return E.copy(ze.getClearColor())},this.setClearColor=function(){ze.setClearColor.apply(ze,arguments)},this.getClearAlpha=function(){return ze.getClearAlpha()},this.setClearAlpha=function(){ze.setClearAlpha.apply(ze,arguments)},this.clear=function(E=!0,V=!0,q=!0){let K=0;if(E){let W=!1;if(L!==null){let ye=L.texture.format;W=ye===rh||ye===sh||ye===ih}if(W){let ye=L.texture.type,we=ye===ii||ye===$i||ye===mr||ye===Ns||ye===eh||ye===th,De=ze.getClearColor(),Ne=ze.getClearAlpha(),$e=De.r,qe=De.g,Oe=De.b;we?(m[0]=$e,m[1]=qe,m[2]=Oe,m[3]=Ne,C.clearBufferuiv(C.COLOR,0,m)):(y[0]=$e,y[1]=qe,y[2]=Oe,y[3]=Ne,C.clearBufferiv(C.COLOR,0,y))}else K|=C.COLOR_BUFFER_BIT}V&&(K|=C.DEPTH_BUFFER_BIT),q&&(K|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),C.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",se,!1),t.removeEventListener("webglcontextrestored",Te,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),Re.dispose(),nt.dispose(),Ee.dispose(),T.dispose(),X.dispose(),ie.dispose(),yt.dispose(),z.dispose(),Le.dispose(),Q.dispose(),Q.removeEventListener("sessionstart",Kh),Q.removeEventListener("sessionend",Zh),Di.stop()};function se(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function Te(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;let E=Be.autoReset,V=Ce.enabled,q=Ce.autoUpdate,K=Ce.needsUpdate,W=Ce.type;Me(),Be.autoReset=E,Ce.enabled=V,Ce.autoUpdate=q,Ce.needsUpdate=K,Ce.type=W}function Se(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Ye(E){let V=E.target;V.removeEventListener("dispose",Ye),It(V)}function It(E){Vt(E),Ee.remove(E)}function Vt(E){let V=Ee.get(E).programs;V!==void 0&&(V.forEach(function(q){Le.releaseProgram(q)}),E.isShaderMaterial&&Le.releaseShaderCache(E))}this.renderBufferDirect=function(E,V,q,K,W,ye){V===null&&(V=ge);let we=W.isMesh&&W.matrixWorld.determinant()<0,De=Df(E,V,q,K,W);_e.setMaterial(K,we);let Ne=q.index,$e=1;if(K.wireframe===!0){if(Ne=le.getWireframeAttribute(q),Ne===void 0)return;$e=2}let qe=q.drawRange,Oe=q.attributes.position,lt=qe.start*$e,xt=(qe.start+qe.count)*$e;ye!==null&&(lt=Math.max(lt,ye.start*$e),xt=Math.min(xt,(ye.start+ye.count)*$e)),Ne!==null?(lt=Math.max(lt,0),xt=Math.min(xt,Ne.count)):Oe!=null&&(lt=Math.max(lt,0),xt=Math.min(xt,Oe.count));let St=xt-lt;if(St<0||St===1/0)return;yt.setup(W,K,De,q,Ne);let Jt,ht=Pe;if(Ne!==null&&(Jt=ne.get(Ne),ht=ot,ht.setIndex(Jt)),W.isMesh)K.wireframe===!0?(_e.setLineWidth(K.wireframeLinewidth*oe()),ht.setMode(C.LINES)):ht.setMode(C.TRIANGLES);else if(W.isLine){let ke=K.linewidth;ke===void 0&&(ke=1),_e.setLineWidth(ke*oe()),W.isLineSegments?ht.setMode(C.LINES):W.isLineLoop?ht.setMode(C.LINE_LOOP):ht.setMode(C.LINE_STRIP)}else W.isPoints?ht.setMode(C.POINTS):W.isSprite&&ht.setMode(C.TRIANGLES);if(W.isBatchedMesh)if(W._multiDrawInstances!==null)ht.renderMultiDrawInstances(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount,W._multiDrawInstances);else if(re.get("WEBGL_multi_draw"))ht.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let ke=W._multiDrawStarts,Wn=W._multiDrawCounts,ut=W._multiDrawCount,Mn=Ne?ne.get(Ne).bytesPerElement:1,is=Ee.get(K).currentProgram.getUniforms();for(let sn=0;sn<ut;sn++)is.setValue(C,"_gl_DrawID",sn),ht.render(ke[sn]/Mn,Wn[sn])}else if(W.isInstancedMesh)ht.renderInstances(lt,St,W.count);else if(q.isInstancedBufferGeometry){let ke=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Wn=Math.min(q.instanceCount,ke);ht.renderInstances(lt,St,Wn)}else ht.render(lt,St)};function dt(E,V,q){E.transparent===!0&&E.side===Rt&&E.forceSinglePass===!1?(E.side=en,E.needsUpdate=!0,zr(E,V,q),E.side=mn,E.needsUpdate=!0,zr(E,V,q),E.side=Rt):zr(E,V,q)}this.compile=function(E,V,q=null){q===null&&(q=E),p=nt.get(q),p.init(V),b.push(p),q.traverseVisible(function(W){W.isLight&&W.layers.test(V.layers)&&(p.pushLight(W),W.castShadow&&p.pushShadow(W))}),E!==q&&E.traverseVisible(function(W){W.isLight&&W.layers.test(V.layers)&&(p.pushLight(W),W.castShadow&&p.pushShadow(W))}),p.setupLights();let K=new Set;return E.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let ye=W.material;if(ye)if(Array.isArray(ye))for(let we=0;we<ye.length;we++){let De=ye[we];dt(De,q,W),K.add(De)}else dt(ye,q,W),K.add(ye)}),b.pop(),p=null,K},this.compileAsync=function(E,V,q=null){let K=this.compile(E,V,q);return new Promise(W=>{function ye(){if(K.forEach(function(we){Ee.get(we).currentProgram.isReady()&&K.delete(we)}),K.size===0){W(E);return}setTimeout(ye,10)}re.get("KHR_parallel_shader_compile")!==null?ye():setTimeout(ye,10)})};let bn=null;function Vn(E){bn&&bn(E)}function Kh(){Di.stop()}function Zh(){Di.start()}let Di=new Qd;Di.setAnimationLoop(Vn),typeof self<"u"&&Di.setContext(self),this.setAnimationLoop=function(E){bn=E,Q.setAnimationLoop(E),E===null?Di.stop():Di.start()},Q.addEventListener("sessionstart",Kh),Q.addEventListener("sessionend",Zh),this.render=function(E,V){if(V!==void 0&&V.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),Q.enabled===!0&&Q.isPresenting===!0&&(Q.cameraAutoUpdate===!0&&Q.updateCamera(V),V=Q.getCamera()),E.isScene===!0&&E.onBeforeRender(g,E,V,L),p=nt.get(E,b.length),p.init(V),b.push(p),Y.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),ee.setFromProjectionMatrix(Y),k=this.localClippingEnabled,ue=pe.init(this.clippingPlanes,k),_=Re.get(E,x.length),_.init(),x.push(_),Q.enabled===!0&&Q.isPresenting===!0){let ye=g.xr.getDepthSensingMesh();ye!==null&&Uo(ye,V,-1/0,g.sortObjects)}Uo(E,V,0,g.sortObjects),_.finish(),g.sortObjects===!0&&_.sort(ae,ce),J=Q.enabled===!1||Q.isPresenting===!1||Q.hasDepthSensing()===!1,J&&ze.addToRenderList(_,E),this.info.render.frame++,ue===!0&&pe.beginShadows();let q=p.state.shadowsArray;Ce.render(q,E,V),ue===!0&&pe.endShadows(),this.info.autoReset===!0&&this.info.reset();let K=_.opaque,W=_.transmissive;if(p.setupLights(),V.isArrayCamera){let ye=V.cameras;if(W.length>0)for(let we=0,De=ye.length;we<De;we++){let Ne=ye[we];Jh(K,W,E,Ne)}J&&ze.render(E);for(let we=0,De=ye.length;we<De;we++){let Ne=ye[we];jh(_,E,Ne,Ne.viewport)}}else W.length>0&&Jh(K,W,E,V),J&&ze.render(E),jh(_,E,V);L!==null&&(R.updateMultisampleRenderTarget(L),R.updateRenderTargetMipmap(L)),E.isScene===!0&&E.onAfterRender(g,E,V),yt.resetDefaultState(),v=-1,M=null,b.pop(),b.length>0?(p=b[b.length-1],ue===!0&&pe.setGlobalState(g.clippingPlanes,p.state.camera)):p=null,x.pop(),x.length>0?_=x[x.length-1]:_=null};function Uo(E,V,q,K){if(E.visible===!1)return;if(E.layers.test(V.layers)){if(E.isGroup)q=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(V);else if(E.isLight)p.pushLight(E),E.castShadow&&p.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||ee.intersectsSprite(E)){K&&me.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Y);let we=ie.update(E),De=E.material;De.visible&&_.push(E,we,De,q,me.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||ee.intersectsObject(E))){let we=ie.update(E),De=E.material;if(K&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),me.copy(E.boundingSphere.center)):(we.boundingSphere===null&&we.computeBoundingSphere(),me.copy(we.boundingSphere.center)),me.applyMatrix4(E.matrixWorld).applyMatrix4(Y)),Array.isArray(De)){let Ne=we.groups;for(let $e=0,qe=Ne.length;$e<qe;$e++){let Oe=Ne[$e],lt=De[Oe.materialIndex];lt&&lt.visible&&_.push(E,we,lt,q,me.z,Oe)}}else De.visible&&_.push(E,we,De,q,me.z,null)}}let ye=E.children;for(let we=0,De=ye.length;we<De;we++)Uo(ye[we],V,q,K)}function jh(E,V,q,K){let W=E.opaque,ye=E.transmissive,we=E.transparent;p.setupLightsView(q),ue===!0&&pe.setGlobalState(g.clippingPlanes,q),K&&_e.viewport(P.copy(K)),W.length>0&&Gr(W,V,q),ye.length>0&&Gr(ye,V,q),we.length>0&&Gr(we,V,q),_e.buffers.depth.setTest(!0),_e.buffers.depth.setMask(!0),_e.buffers.color.setMask(!0),_e.setPolygonOffset(!1)}function Jh(E,V,q,K){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[K.id]===void 0&&(p.state.transmissionRenderTarget[K.id]=new si(1,1,{generateMipmaps:!0,type:re.has("EXT_color_buffer_half_float")||re.has("EXT_color_buffer_float")?Lr:ii,minFilter:Nn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:it.workingColorSpace}));let ye=p.state.transmissionRenderTarget[K.id],we=K.viewport||P;ye.setSize(we.z,we.w);let De=g.getRenderTarget();g.setRenderTarget(ye),g.getClearColor(D),I=g.getClearAlpha(),I<1&&g.setClearColor(16777215,.5),g.clear(),J&&ze.render(q);let Ne=g.toneMapping;g.toneMapping=wi;let $e=K.viewport;if(K.viewport!==void 0&&(K.viewport=void 0),p.setupLightsView(K),ue===!0&&pe.setGlobalState(g.clippingPlanes,K),Gr(E,q,K),R.updateMultisampleRenderTarget(ye),R.updateRenderTargetMipmap(ye),re.has("WEBGL_multisampled_render_to_texture")===!1){let qe=!1;for(let Oe=0,lt=V.length;Oe<lt;Oe++){let xt=V[Oe],St=xt.object,Jt=xt.geometry,ht=xt.material,ke=xt.group;if(ht.side===Rt&&St.layers.test(K.layers)){let Wn=ht.side;ht.side=en,ht.needsUpdate=!0,Qh(St,q,K,Jt,ht,ke),ht.side=Wn,ht.needsUpdate=!0,qe=!0}}qe===!0&&(R.updateMultisampleRenderTarget(ye),R.updateRenderTargetMipmap(ye))}g.setRenderTarget(De),g.setClearColor(D,I),$e!==void 0&&(K.viewport=$e),g.toneMapping=Ne}function Gr(E,V,q){let K=V.isScene===!0?V.overrideMaterial:null;for(let W=0,ye=E.length;W<ye;W++){let we=E[W],De=we.object,Ne=we.geometry,$e=K===null?we.material:K,qe=we.group;De.layers.test(q.layers)&&Qh(De,V,q,Ne,$e,qe)}}function Qh(E,V,q,K,W,ye){E.onBeforeRender(g,V,q,K,W,ye),E.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),W.onBeforeRender(g,V,q,K,E,ye),W.transparent===!0&&W.side===Rt&&W.forceSinglePass===!1?(W.side=en,W.needsUpdate=!0,g.renderBufferDirect(q,V,K,W,E,ye),W.side=mn,W.needsUpdate=!0,g.renderBufferDirect(q,V,K,W,E,ye),W.side=Rt):g.renderBufferDirect(q,V,K,W,E,ye),E.onAfterRender(g,V,q,K,W,ye)}function zr(E,V,q){V.isScene!==!0&&(V=ge);let K=Ee.get(E),W=p.state.lights,ye=p.state.shadowsArray,we=W.state.version,De=Le.getParameters(E,W.state,ye,V,q),Ne=Le.getProgramCacheKey(De),$e=K.programs;K.environment=E.isMeshStandardMaterial?V.environment:null,K.fog=V.fog,K.envMap=(E.isMeshStandardMaterial?X:T).get(E.envMap||K.environment),K.envMapRotation=K.environment!==null&&E.envMap===null?V.environmentRotation:E.envMapRotation,$e===void 0&&(E.addEventListener("dispose",Ye),$e=new Map,K.programs=$e);let qe=$e.get(Ne);if(qe!==void 0){if(K.currentProgram===qe&&K.lightsStateVersion===we)return tu(E,De),qe}else De.uniforms=Le.getUniforms(E),E.onBeforeCompile(De,g),qe=Le.acquireProgram(De,Ne),$e.set(Ne,qe),K.uniforms=De.uniforms;let Oe=K.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Oe.clippingPlanes=pe.uniform),tu(E,De),K.needsLights=Of(E),K.lightsStateVersion=we,K.needsLights&&(Oe.ambientLightColor.value=W.state.ambient,Oe.lightProbe.value=W.state.probe,Oe.directionalLights.value=W.state.directional,Oe.directionalLightShadows.value=W.state.directionalShadow,Oe.spotLights.value=W.state.spot,Oe.spotLightShadows.value=W.state.spotShadow,Oe.rectAreaLights.value=W.state.rectArea,Oe.ltc_1.value=W.state.rectAreaLTC1,Oe.ltc_2.value=W.state.rectAreaLTC2,Oe.pointLights.value=W.state.point,Oe.pointLightShadows.value=W.state.pointShadow,Oe.hemisphereLights.value=W.state.hemi,Oe.directionalShadowMap.value=W.state.directionalShadowMap,Oe.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Oe.spotShadowMap.value=W.state.spotShadowMap,Oe.spotLightMatrix.value=W.state.spotLightMatrix,Oe.spotLightMap.value=W.state.spotLightMap,Oe.pointShadowMap.value=W.state.pointShadowMap,Oe.pointShadowMatrix.value=W.state.pointShadowMatrix),K.currentProgram=qe,K.uniformsList=null,qe}function eu(E){if(E.uniformsList===null){let V=E.currentProgram.getUniforms();E.uniformsList=Ps.seqWithValue(V.seq,E.uniforms)}return E.uniformsList}function tu(E,V){let q=Ee.get(E);q.outputColorSpace=V.outputColorSpace,q.batching=V.batching,q.batchingColor=V.batchingColor,q.instancing=V.instancing,q.instancingColor=V.instancingColor,q.instancingMorph=V.instancingMorph,q.skinning=V.skinning,q.morphTargets=V.morphTargets,q.morphNormals=V.morphNormals,q.morphColors=V.morphColors,q.morphTargetsCount=V.morphTargetsCount,q.numClippingPlanes=V.numClippingPlanes,q.numIntersection=V.numClipIntersection,q.vertexAlphas=V.vertexAlphas,q.vertexTangents=V.vertexTangents,q.toneMapping=V.toneMapping}function Df(E,V,q,K,W){V.isScene!==!0&&(V=ge),R.resetTextureUnits();let ye=V.fog,we=K.isMeshStandardMaterial?V.environment:null,De=L===null?g.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:Yt,Ne=(K.isMeshStandardMaterial?X:T).get(K.envMap||we),$e=K.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,qe=!!q.attributes.tangent&&(!!K.normalMap||K.anisotropy>0),Oe=!!q.morphAttributes.position,lt=!!q.morphAttributes.normal,xt=!!q.morphAttributes.color,St=wi;K.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(St=g.toneMapping);let Jt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,ht=Jt!==void 0?Jt.length:0,ke=Ee.get(K),Wn=p.state.lights;if(ue===!0&&(k===!0||E!==M)){let un=E===M&&K.id===v;pe.setState(K,E,un)}let ut=!1;K.version===ke.__version?(ke.needsLights&&ke.lightsStateVersion!==Wn.state.version||ke.outputColorSpace!==De||W.isBatchedMesh&&ke.batching===!1||!W.isBatchedMesh&&ke.batching===!0||W.isBatchedMesh&&ke.batchingColor===!0&&W.colorTexture===null||W.isBatchedMesh&&ke.batchingColor===!1&&W.colorTexture!==null||W.isInstancedMesh&&ke.instancing===!1||!W.isInstancedMesh&&ke.instancing===!0||W.isSkinnedMesh&&ke.skinning===!1||!W.isSkinnedMesh&&ke.skinning===!0||W.isInstancedMesh&&ke.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&ke.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&ke.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&ke.instancingMorph===!1&&W.morphTexture!==null||ke.envMap!==Ne||K.fog===!0&&ke.fog!==ye||ke.numClippingPlanes!==void 0&&(ke.numClippingPlanes!==pe.numPlanes||ke.numIntersection!==pe.numIntersection)||ke.vertexAlphas!==$e||ke.vertexTangents!==qe||ke.morphTargets!==Oe||ke.morphNormals!==lt||ke.morphColors!==xt||ke.toneMapping!==St||ke.morphTargetsCount!==ht)&&(ut=!0):(ut=!0,ke.__version=K.version);let Mn=ke.currentProgram;ut===!0&&(Mn=zr(K,V,W));let is=!1,sn=!1,Zs=!1,wt=Mn.getUniforms(),In=ke.uniforms;if(_e.useProgram(Mn.program)&&(is=!0,sn=!0,Zs=!0),K.id!==v&&(v=K.id,sn=!0),is||M!==E){_e.buffers.depth.getReversed()?(B.copy(E.projectionMatrix),em(B),tm(B),wt.setValue(C,"projectionMatrix",B)):wt.setValue(C,"projectionMatrix",E.projectionMatrix),wt.setValue(C,"viewMatrix",E.matrixWorldInverse);let di=wt.map.cameraPosition;di!==void 0&&di.setValue(C,de.setFromMatrixPosition(E.matrixWorld)),be.logarithmicDepthBuffer&&wt.setValue(C,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(K.isMeshPhongMaterial||K.isMeshToonMaterial||K.isMeshLambertMaterial||K.isMeshBasicMaterial||K.isMeshStandardMaterial||K.isShaderMaterial)&&wt.setValue(C,"isOrthographic",E.isOrthographicCamera===!0),M!==E&&(M=E,sn=!0,Zs=!0)}if(W.isSkinnedMesh){wt.setOptional(C,W,"bindMatrix"),wt.setOptional(C,W,"bindMatrixInverse");let un=W.skeleton;un&&(un.boneTexture===null&&un.computeBoneTexture(),wt.setValue(C,"boneTexture",un.boneTexture,R))}W.isBatchedMesh&&(wt.setOptional(C,W,"batchingTexture"),wt.setValue(C,"batchingTexture",W._matricesTexture,R),wt.setOptional(C,W,"batchingIdTexture"),wt.setValue(C,"batchingIdTexture",W._indirectTexture,R),wt.setOptional(C,W,"batchingColorTexture"),W._colorsTexture!==null&&wt.setValue(C,"batchingColorTexture",W._colorsTexture,R));let js=q.morphAttributes;if((js.position!==void 0||js.normal!==void 0||js.color!==void 0)&&Xe.update(W,q,Mn),(sn||ke.receiveShadow!==W.receiveShadow)&&(ke.receiveShadow=W.receiveShadow,wt.setValue(C,"receiveShadow",W.receiveShadow)),K.isMeshGouraudMaterial&&K.envMap!==null&&(In.envMap.value=Ne,In.flipEnvMap.value=Ne.isCubeTexture&&Ne.isRenderTargetTexture===!1?-1:1),K.isMeshStandardMaterial&&K.envMap===null&&V.environment!==null&&(In.envMapIntensity.value=V.environmentIntensity),sn&&(wt.setValue(C,"toneMappingExposure",g.toneMappingExposure),ke.needsLights&&Nf(In,Zs),ye&&K.fog===!0&&ve.refreshFogUniforms(In,ye),ve.refreshMaterialUniforms(In,K,G,$,p.state.transmissionRenderTarget[E.id]),Ps.upload(C,eu(ke),In,R)),K.isShaderMaterial&&K.uniformsNeedUpdate===!0&&(Ps.upload(C,eu(ke),In,R),K.uniformsNeedUpdate=!1),K.isSpriteMaterial&&wt.setValue(C,"center",W.center),wt.setValue(C,"modelViewMatrix",W.modelViewMatrix),wt.setValue(C,"normalMatrix",W.normalMatrix),wt.setValue(C,"modelMatrix",W.matrixWorld),K.isShaderMaterial||K.isRawShaderMaterial){let un=K.uniformsGroups;for(let di=0,fi=un.length;di<fi;di++){let nu=un[di];z.update(nu,Mn),z.bind(nu,Mn)}}return Mn}function Nf(E,V){E.ambientLightColor.needsUpdate=V,E.lightProbe.needsUpdate=V,E.directionalLights.needsUpdate=V,E.directionalLightShadows.needsUpdate=V,E.pointLights.needsUpdate=V,E.pointLightShadows.needsUpdate=V,E.spotLights.needsUpdate=V,E.spotLightShadows.needsUpdate=V,E.rectAreaLights.needsUpdate=V,E.hemisphereLights.needsUpdate=V}function Of(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return L},this.setRenderTargetTextures=function(E,V,q){Ee.get(E.texture).__webglTexture=V,Ee.get(E.depthTexture).__webglTexture=q;let K=Ee.get(E);K.__hasExternalTextures=!0,K.__autoAllocateDepthBuffer=q===void 0,K.__autoAllocateDepthBuffer||re.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),K.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(E,V){let q=Ee.get(E);q.__webglFramebuffer=V,q.__useDefaultFramebuffer=V===void 0},this.setRenderTarget=function(E,V=0,q=0){L=E,w=V,A=q;let K=!0,W=null,ye=!1,we=!1;if(E){let Ne=Ee.get(E);if(Ne.__useDefaultFramebuffer!==void 0)_e.bindFramebuffer(C.FRAMEBUFFER,null),K=!1;else if(Ne.__webglFramebuffer===void 0)R.setupRenderTarget(E);else if(Ne.__hasExternalTextures)R.rebindTextures(E,Ee.get(E.texture).__webglTexture,Ee.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Oe=E.depthTexture;if(Ne.__boundDepthTexture!==Oe){if(Oe!==null&&Ee.has(Oe)&&(E.width!==Oe.image.width||E.height!==Oe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");R.setupDepthRenderbuffer(E)}}let $e=E.texture;($e.isData3DTexture||$e.isDataArrayTexture||$e.isCompressedArrayTexture)&&(we=!0);let qe=Ee.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(qe[V])?W=qe[V][q]:W=qe[V],ye=!0):E.samples>0&&R.useMultisampledRTT(E)===!1?W=Ee.get(E).__webglMultisampledFramebuffer:Array.isArray(qe)?W=qe[q]:W=qe,P.copy(E.viewport),U.copy(E.scissor),N=E.scissorTest}else P.copy(fe).multiplyScalar(G).floor(),U.copy(Ie).multiplyScalar(G).floor(),N=Qe;if(_e.bindFramebuffer(C.FRAMEBUFFER,W)&&K&&_e.drawBuffers(E,W),_e.viewport(P),_e.scissor(U),_e.setScissorTest(N),ye){let Ne=Ee.get(E.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+V,Ne.__webglTexture,q)}else if(we){let Ne=Ee.get(E.texture),$e=V||0;C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,Ne.__webglTexture,q||0,$e)}v=-1},this.readRenderTargetPixels=function(E,V,q,K,W,ye,we){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let De=Ee.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&we!==void 0&&(De=De[we]),De){_e.bindFramebuffer(C.FRAMEBUFFER,De);try{let Ne=E.texture,$e=Ne.format,qe=Ne.type;if(!be.textureFormatReadable($e)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!be.textureTypeReadable(qe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=E.width-K&&q>=0&&q<=E.height-W&&C.readPixels(V,q,K,W,je.convert($e),je.convert(qe),ye)}finally{let Ne=L!==null?Ee.get(L).__webglFramebuffer:null;_e.bindFramebuffer(C.FRAMEBUFFER,Ne)}}},this.readRenderTargetPixelsAsync=async function(E,V,q,K,W,ye,we){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let De=Ee.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&we!==void 0&&(De=De[we]),De){let Ne=E.texture,$e=Ne.format,qe=Ne.type;if(!be.textureFormatReadable($e))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!be.textureTypeReadable(qe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(V>=0&&V<=E.width-K&&q>=0&&q<=E.height-W){_e.bindFramebuffer(C.FRAMEBUFFER,De);let Oe=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,Oe),C.bufferData(C.PIXEL_PACK_BUFFER,ye.byteLength,C.STREAM_READ),C.readPixels(V,q,K,W,je.convert($e),je.convert(qe),0);let lt=L!==null?Ee.get(L).__webglFramebuffer:null;_e.bindFramebuffer(C.FRAMEBUFFER,lt);let xt=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await Qp(C,xt,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,Oe),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,ye),C.deleteBuffer(Oe),C.deleteSync(xt),ye}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(E,V=null,q=0){E.isTexture!==!0&&(ar("WebGLRenderer: copyFramebufferToTexture function signature has changed."),V=arguments[0]||null,E=arguments[1]);let K=Math.pow(2,-q),W=Math.floor(E.image.width*K),ye=Math.floor(E.image.height*K),we=V!==null?V.x:0,De=V!==null?V.y:0;R.setTexture2D(E,0),C.copyTexSubImage2D(C.TEXTURE_2D,q,0,0,we,De,W,ye),_e.unbindTexture()},this.copyTextureToTexture=function(E,V,q=null,K=null,W=0){E.isTexture!==!0&&(ar("WebGLRenderer: copyTextureToTexture function signature has changed."),K=arguments[0]||null,E=arguments[1],V=arguments[2],W=arguments[3]||0,q=null);let ye,we,De,Ne,$e,qe,Oe,lt,xt,St=E.isCompressedTexture?E.mipmaps[W]:E.image;q!==null?(ye=q.max.x-q.min.x,we=q.max.y-q.min.y,De=q.isBox3?q.max.z-q.min.z:1,Ne=q.min.x,$e=q.min.y,qe=q.isBox3?q.min.z:0):(ye=St.width,we=St.height,De=St.depth||1,Ne=0,$e=0,qe=0),K!==null?(Oe=K.x,lt=K.y,xt=K.z):(Oe=0,lt=0,xt=0);let Jt=je.convert(V.format),ht=je.convert(V.type),ke;V.isData3DTexture?(R.setTexture3D(V,0),ke=C.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?(R.setTexture2DArray(V,0),ke=C.TEXTURE_2D_ARRAY):(R.setTexture2D(V,0),ke=C.TEXTURE_2D),C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,V.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,V.unpackAlignment);let Wn=C.getParameter(C.UNPACK_ROW_LENGTH),ut=C.getParameter(C.UNPACK_IMAGE_HEIGHT),Mn=C.getParameter(C.UNPACK_SKIP_PIXELS),is=C.getParameter(C.UNPACK_SKIP_ROWS),sn=C.getParameter(C.UNPACK_SKIP_IMAGES);C.pixelStorei(C.UNPACK_ROW_LENGTH,St.width),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,St.height),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Ne),C.pixelStorei(C.UNPACK_SKIP_ROWS,$e),C.pixelStorei(C.UNPACK_SKIP_IMAGES,qe);let Zs=E.isDataArrayTexture||E.isData3DTexture,wt=V.isDataArrayTexture||V.isData3DTexture;if(E.isRenderTargetTexture||E.isDepthTexture){let In=Ee.get(E),js=Ee.get(V),un=Ee.get(In.__renderTarget),di=Ee.get(js.__renderTarget);_e.bindFramebuffer(C.READ_FRAMEBUFFER,un.__webglFramebuffer),_e.bindFramebuffer(C.DRAW_FRAMEBUFFER,di.__webglFramebuffer);for(let fi=0;fi<De;fi++)Zs&&C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,Ee.get(E).__webglTexture,W,qe+fi),E.isDepthTexture?(wt&&C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,Ee.get(V).__webglTexture,W,xt+fi),C.blitFramebuffer(Ne,$e,ye,we,Oe,lt,ye,we,C.DEPTH_BUFFER_BIT,C.NEAREST)):wt?C.copyTexSubImage3D(ke,W,Oe,lt,xt+fi,Ne,$e,ye,we):C.copyTexSubImage2D(ke,W,Oe,lt,xt+fi,Ne,$e,ye,we);_e.bindFramebuffer(C.READ_FRAMEBUFFER,null),_e.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else wt?E.isDataTexture||E.isData3DTexture?C.texSubImage3D(ke,W,Oe,lt,xt,ye,we,De,Jt,ht,St.data):V.isCompressedArrayTexture?C.compressedTexSubImage3D(ke,W,Oe,lt,xt,ye,we,De,Jt,St.data):C.texSubImage3D(ke,W,Oe,lt,xt,ye,we,De,Jt,ht,St):E.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,W,Oe,lt,ye,we,Jt,ht,St.data):E.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,W,Oe,lt,St.width,St.height,Jt,St.data):C.texSubImage2D(C.TEXTURE_2D,W,Oe,lt,ye,we,Jt,ht,St);C.pixelStorei(C.UNPACK_ROW_LENGTH,Wn),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,ut),C.pixelStorei(C.UNPACK_SKIP_PIXELS,Mn),C.pixelStorei(C.UNPACK_SKIP_ROWS,is),C.pixelStorei(C.UNPACK_SKIP_IMAGES,sn),W===0&&V.generateMipmaps&&C.generateMipmap(ke),_e.unbindTexture()},this.copyTextureToTexture3D=function(E,V,q=null,K=null,W=0){return E.isTexture!==!0&&(ar("WebGLRenderer: copyTextureToTexture3D function signature has changed."),q=arguments[0]||null,K=arguments[1]||null,E=arguments[2],V=arguments[3],W=arguments[4]||0),ar('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(E,V,q,K,W)},this.initRenderTarget=function(E){Ee.get(E).__webglFramebuffer===void 0&&R.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?R.setTextureCube(E,0):E.isData3DTexture?R.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?R.setTexture2DArray(E,0):R.setTexture2D(E,0),_e.unbindTexture()},this.resetState=function(){w=0,A=0,L=null,_e.reset(),yt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ti}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=it._getDrawingBufferColorSpace(e),t.unpackColorSpace=it._getUnpackColorSpace()}},Xa=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new He(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var $a=class extends Pt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Un,this.environmentIntensity=1,this.environmentRotation=new Un,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},xr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=uc,this.updateRanges=[],this.version=0,this.uuid=pn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=pn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=pn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},qt=new O,vr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)qt.fromBufferAttribute(this,t),qt.applyMatrix4(e),this.setXYZ(t,qt.x,qt.y,qt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)qt.fromBufferAttribute(this,t),qt.applyNormalMatrix(e),this.setXYZ(t,qt.x,qt.y,qt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)qt.fromBufferAttribute(this,t),qt.transformDirection(e),this.setXYZ(t,qt.x,qt.y,qt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=En(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ft(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=ft(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=ft(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=ft(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=ft(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=En(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=En(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=En(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=En(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),s=ft(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),s=ft(s,this.array),r=ft(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new vt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var ud=new O,dd=new ct,fd=new ct,Ky=new O,pd=new We,xa=new O,vl=new ln,md=new We,bl=new ri,Ya=class extends Fe{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=_u,this.bindMatrix=new We,this.bindMatrixInverse=new We,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Zt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,xa),this.boundingBox.expandByPoint(xa)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ln),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,xa),this.boundingSphere.expandByPoint(xa)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vl.copy(this.boundingSphere),vl.applyMatrix4(s),e.ray.intersectsSphere(vl)!==!1&&(md.copy(s).invert(),bl.copy(e.ray).applyMatrix4(md),!(this.boundingBox!==null&&bl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,bl)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new ct,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===_u?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===bp?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;dd.fromBufferAttribute(s.attributes.skinIndex,e),fd.fromBufferAttribute(s.attributes.skinWeight,e),ud.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=fd.getComponent(r);if(a!==0){let o=dd.getComponent(r);pd.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(Ky.copy(ud).applyMatrix4(pd),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},br=class extends Pt{constructor(){super(),this.isBone=!0,this.type="Bone"}},qa=class extends Gt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=$t,u=$t,h,d){super(null,a,o,l,c,u,s,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},gd=new We,Zy=new We,Ka=class i{constructor(e=[],t=[]){this.uuid=pn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new We)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new We;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:Zy;gd.multiplyMatrices(o,t[r]),gd.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new qa(t,e,e,fn,An);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new br),this.bones.push(a),this.boneInverses.push(new We().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},Yi=class extends vt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},bs=new We,_d=new We,va=[],yd=new Zt,jy=new We,nr=new Fe,ir=new ln,Za=class extends Fe{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Yi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,jy)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Zt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,bs),yd.copy(e.boundingBox).applyMatrix4(bs),this.boundingBox.union(yd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ln),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,bs),ir.copy(e.boundingSphere).applyMatrix4(bs),this.boundingSphere.union(ir)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(nr.geometry=this.geometry,nr.material=this.material,nr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ir.copy(this.boundingSphere),ir.applyMatrix4(n),e.ray.intersectsSphere(ir)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,bs),_d.multiplyMatrices(n,bs),nr.matrixWorld=_d,nr.raycast(e,va);for(let a=0,o=va.length;a<o;a++){let l=va[a];l.instanceId=r,l.object=this,t.push(l)}va.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Yi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new qa(new Float32Array(s*this.count),s,this.count,nh,An));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var Gs=class extends cn{static get type(){return"LineBasicMaterial"}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new He(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},ja=new O,Ja=new O,xd=new We,sr=new ri,ba=new ln,Ml=new O,vd=new O,kn=class extends Pt{constructor(e=new Mt,t=new Gs){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)ja.fromBufferAttribute(t,s-1),Ja.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=ja.distanceTo(Ja);e.setAttribute("lineDistance",new st(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ba.copy(n.boundingSphere),ba.applyMatrix4(s),ba.radius+=r,e.ray.intersectsSphere(ba)===!1)return;xd.copy(s).invert(),sr.copy(e.ray).applyMatrix4(xd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){let f=Math.max(0,a.start),m=Math.min(u.count,a.start+a.count);for(let y=f,_=m-1;y<_;y+=c){let p=u.getX(y),x=u.getX(y+1),b=Ma(this,e,sr,l,p,x);b&&t.push(b)}if(this.isLineLoop){let y=u.getX(m-1),_=u.getX(f),p=Ma(this,e,sr,l,y,_);p&&t.push(p)}}else{let f=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let y=f,_=m-1;y<_;y+=c){let p=Ma(this,e,sr,l,y,y+1);p&&t.push(p)}if(this.isLineLoop){let y=Ma(this,e,sr,l,m-1,f);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Ma(i,e,t,n,s,r){let a=i.geometry.attributes.position;if(ja.fromBufferAttribute(a,s),Ja.fromBufferAttribute(a,r),t.distanceSqToSegment(ja,Ja,Ml,vd)>n)return;Ml.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Ml);if(!(l<e.near||l>e.far))return{distance:l,point:vd.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}var bd=new O,Md=new O,Qa=class extends kn{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)bd.fromBufferAttribute(t,s),Md.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+bd.distanceTo(Md);e.setAttribute("lineDistance",new st(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},eo=class extends kn{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Mr=class extends cn{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new He(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Sd=new We,Rc=new ri,Sa=new ln,wa=new O,to=class extends Pt{constructor(e=new Mt,t=new Mr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Sa.copy(n.boundingSphere),Sa.applyMatrix4(s),Sa.radius+=r,e.ray.intersectsSphere(Sa)===!1)return;Sd.copy(s).invert(),Rc.copy(e.ray).applyMatrix4(Sd);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,h=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let m=d,y=f;m<y;m++){let _=c.getX(m);wa.fromBufferAttribute(h,_),wd(wa,_,l,s,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(h.count,a.start+a.count);for(let m=d,y=f;m<y;m++)wa.fromBufferAttribute(h,m),wd(wa,m,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function wd(i,e,t,n,s,r,a){let o=Rc.distanceSqToPoint(i);if(o<t){let l=new O;Rc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ai=class extends Gt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},gn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let u=n[s],d=n[s+1]-u,f=(a-u)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new he:new O);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new O,s=[],r=[],a=[],o=new O,l=new We;for(let f=0;f<=e;f++){let m=f/e;s[f]=this.getTangentAt(m,new O)}r[0]=new O,a[0]=new O;let c=Number.MAX_VALUE,u=Math.abs(s[0].x),h=Math.abs(s[0].y),d=Math.abs(s[0].z);u<=c&&(c=u,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Dt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,m))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(Dt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],f*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Sr=class extends gn{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new he){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*u-f*h+this.aX,c=d*h+f*u+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Cc=class extends Sr{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function ch(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,u,h){let d=(a-r)/c-(o-r)/(c+u)+(o-a)/u,f=(o-a)/u-(l-a)/(u+h)+(l-o)/h;d*=u,f*=u,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Ta=new O,Sl=new ch,wl=new ch,Tl=new ch,Pc=class extends gn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new O){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,u;this.closed||o>0?c=s[(o-1)%r]:(Ta.subVectors(s[0],s[1]).add(s[0]),c=Ta);let h=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?u=s[(o+2)%r]:(Ta.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=Ta),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(h),f),y=Math.pow(h.distanceToSquared(d),f),_=Math.pow(d.distanceToSquared(u),f);y<1e-4&&(y=1),m<1e-4&&(m=y),_<1e-4&&(_=y),Sl.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,m,y,_),wl.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,m,y,_),Tl.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,m,y,_)}else this.curveType==="catmullrom"&&(Sl.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),wl.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),Tl.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return n.set(Sl.calc(l),wl.calc(l),Tl.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new O().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Td(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function Jy(i,e){let t=1-i;return t*t*e}function Qy(i,e){return 2*(1-i)*i*e}function ex(i,e){return i*i*e}function dr(i,e,t,n){return Jy(i,e)+Qy(i,t)+ex(i,n)}function tx(i,e){let t=1-i;return t*t*t*e}function nx(i,e){let t=1-i;return 3*t*t*i*e}function ix(i,e){return 3*(1-i)*i*i*e}function sx(i,e){return i*i*i*e}function fr(i,e,t,n,s){return tx(i,e)+nx(i,t)+ix(i,n)+sx(i,s)}var no=class extends gn{constructor(e=new he,t=new he,n=new he,s=new he){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new he){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(fr(e,s.x,r.x,a.x,o.x),fr(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ic=class extends gn{constructor(e=new O,t=new O,n=new O,s=new O){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new O){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(fr(e,s.x,r.x,a.x,o.x),fr(e,s.y,r.y,a.y,o.y),fr(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},io=class extends gn{constructor(e=new he,t=new he){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new he){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new he){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Lc=class extends gn{constructor(e=new O,t=new O){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new O){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new O){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},so=class extends gn{constructor(e=new he,t=new he,n=new he){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new he){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(dr(e,s.x,r.x,a.x),dr(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Dc=class extends gn{constructor(e=new O,t=new O,n=new O){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new O){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(dr(e,s.x,r.x,a.x),dr(e,s.y,r.y,a.y),dr(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ro=class extends gn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new he){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],u=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return n.set(Td(o,l.x,c.x,u.x,h.x),Td(o,l.y,c.y,u.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new he().fromArray(s))}return this}},Nc=Object.freeze({__proto__:null,ArcCurve:Cc,CatmullRomCurve3:Pc,CubicBezierCurve:no,CubicBezierCurve3:Ic,EllipseCurve:Sr,LineCurve:io,LineCurve3:Lc,QuadraticBezierCurve:so,QuadraticBezierCurve3:Dc,SplineCurve:ro}),Oc=class extends gn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Nc[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let u=l[c];n&&n.equals(u)||(t.push(u),n=u)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Nc[s.type]().fromJSON(s))}return this}},ao=class extends Oc{constructor(e){super(),this.type="Path",this.currentPoint=new he,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new io(this.currentPoint.clone(),new he(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new so(this.currentPoint.clone(),new he(e,t),new he(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){let o=new no(this.currentPoint.clone(),new he(e,t),new he(n,s),new he(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new ro(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){let c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(e+c,t+u,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){let c=new Sr(e,t,n,s,r,a,o,l);if(this.curves.length>0){let h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);let u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}};var wr=class i extends Mt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new O,u=new he;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,d=3;h<=t;h++,d+=3){let f=n+h/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),u.x=(a[d]/e+1)/2,u.y=(a[d+1]/e+1)/2,l.push(u.x,u.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new st(a,3)),this.setAttribute("normal",new st(o,3)),this.setAttribute("uv",new st(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},oi=class i extends Mt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let u=[],h=[],d=[],f=[],m=0,y=[],_=n/2,p=0;x(),a===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(u),this.setAttribute("position",new st(h,3)),this.setAttribute("normal",new st(d,3)),this.setAttribute("uv",new st(f,2));function x(){let g=new O,S=new O,w=0,A=(t-e)/n;for(let L=0;L<=r;L++){let v=[],M=L/r,P=M*(t-e)+e;for(let U=0;U<=s;U++){let N=U/s,D=N*l+o,I=Math.sin(D),F=Math.cos(D);S.x=P*I,S.y=-M*n+_,S.z=P*F,h.push(S.x,S.y,S.z),g.set(I,A,F).normalize(),d.push(g.x,g.y,g.z),f.push(N,1-M),v.push(m++)}y.push(v)}for(let L=0;L<s;L++)for(let v=0;v<r;v++){let M=y[v][L],P=y[v+1][L],U=y[v+1][L+1],N=y[v][L+1];(e>0||v!==0)&&(u.push(M,P,N),w+=3),(t>0||v!==r-1)&&(u.push(P,U,N),w+=3)}c.addGroup(p,w,0),p+=w}function b(g){let S=m,w=new he,A=new O,L=0,v=g===!0?e:t,M=g===!0?1:-1;for(let U=1;U<=s;U++)h.push(0,_*M,0),d.push(0,M,0),f.push(.5,.5),m++;let P=m;for(let U=0;U<=s;U++){let D=U/s*l+o,I=Math.cos(D),F=Math.sin(D);A.x=v*F,A.y=_*M,A.z=v*I,h.push(A.x,A.y,A.z),d.push(0,M,0),w.x=I*.5+.5,w.y=F*.5*M+.5,f.push(w.x,w.y),m++}for(let U=0;U<s;U++){let N=S+U,D=P+U;g===!0?u.push(D,D+1,N):u.push(D+1,D,N),L+=3}c.addGroup(p,L,g===!0?1:2),p+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var zs=class extends ao{constructor(e){super(e),this.uuid=pn(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new ao().fromJSON(s))}return this}},rx={triangulate:function(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=rf(i,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c,u,h,d,f;if(n&&(r=hx(i,e,r,t)),i.length>80*t){o=c=i[0],l=u=i[1];for(let m=t;m<s;m+=t)h=i[m],d=i[m+1],h<o&&(o=h),d<l&&(l=d),h>c&&(c=h),d>u&&(u=d);f=Math.max(c-o,u-l),f=f!==0?32767/f:0}return Tr(r,a,t,o,l,f,0),a}};function rf(i,e,t,n,s){let r,a;if(s===bx(i,e,t,n)>0)for(r=e;r<t;r+=n)a=Ed(r,i[r],i[r+1],a);else for(r=t-n;r>=e;r-=n)a=Ed(r,i[r],i[r+1],a);return a&&To(a,a.next)&&(Ar(a),a=a.next),a}function qi(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(To(t,t.next)||Ct(t.prev,t,t.next)===0)){if(Ar(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Tr(i,e,t,n,s,r,a){if(!i)return;!a&&r&&mx(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?ox(i,n,s,r):ax(i)){e.push(l.i/t|0),e.push(i.i/t|0),e.push(c.i/t|0),Ar(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=lx(qi(i),e,t),Tr(i,e,t,n,s,r,2)):a===2&&cx(i,e,t,n,s,r):Tr(qi(i),e,t,n,s,r,1);break}}}function ax(i){let e=i.prev,t=i,n=i.next;if(Ct(e,t,n)>=0)return!1;let s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,u=s<r?s<a?s:a:r<a?r:a,h=o<l?o<c?o:c:l<c?l:c,d=s>r?s>a?s:a:r>a?r:a,f=o>l?o>c?o:c:l>c?l:c,m=n.next;for(;m!==e;){if(m.x>=u&&m.x<=d&&m.y>=h&&m.y<=f&&Es(s,o,r,l,a,c,m.x,m.y)&&Ct(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ox(i,e,t,n){let s=i.prev,r=i,a=i.next;if(Ct(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,u=s.y,h=r.y,d=a.y,f=o<l?o<c?o:c:l<c?l:c,m=u<h?u<d?u:d:h<d?h:d,y=o>l?o>c?o:c:l>c?l:c,_=u>h?u>d?u:d:h>d?h:d,p=Uc(f,m,e,t,n),x=Uc(y,_,e,t,n),b=i.prevZ,g=i.nextZ;for(;b&&b.z>=p&&g&&g.z<=x;){if(b.x>=f&&b.x<=y&&b.y>=m&&b.y<=_&&b!==s&&b!==a&&Es(o,u,l,h,c,d,b.x,b.y)&&Ct(b.prev,b,b.next)>=0||(b=b.prevZ,g.x>=f&&g.x<=y&&g.y>=m&&g.y<=_&&g!==s&&g!==a&&Es(o,u,l,h,c,d,g.x,g.y)&&Ct(g.prev,g,g.next)>=0))return!1;g=g.nextZ}for(;b&&b.z>=p;){if(b.x>=f&&b.x<=y&&b.y>=m&&b.y<=_&&b!==s&&b!==a&&Es(o,u,l,h,c,d,b.x,b.y)&&Ct(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;g&&g.z<=x;){if(g.x>=f&&g.x<=y&&g.y>=m&&g.y<=_&&g!==s&&g!==a&&Es(o,u,l,h,c,d,g.x,g.y)&&Ct(g.prev,g,g.next)>=0)return!1;g=g.nextZ}return!0}function lx(i,e,t){let n=i;do{let s=n.prev,r=n.next.next;!To(s,r)&&af(s,n,n.next,r)&&Er(s,r)&&Er(r,s)&&(e.push(s.i/t|0),e.push(n.i/t|0),e.push(r.i/t|0),Ar(n),Ar(n.next),n=i=r),n=n.next}while(n!==i);return qi(n)}function cx(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&yx(a,o)){let l=of(a,o);a=qi(a,a.next),l=qi(l,l.next),Tr(a,e,t,n,s,r,0),Tr(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function hx(i,e,t,n){let s=[],r,a,o,l,c;for(r=0,a=e.length;r<a;r++)o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=rf(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(_x(c));for(s.sort(ux),r=0;r<s.length;r++)t=dx(s[r],t);return t}function ux(i,e){return i.x-e.x}function dx(i,e){let t=fx(i,e);if(!t)return e;let n=of(t,i);return qi(n,n.next),qi(t,t.next)}function fx(i,e){let t=e,n=-1/0,s,r=i.x,a=i.y;do{if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){let d=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=r&&d>n&&(n=d,s=t.x<t.next.x?t:t.next,d===r))return s}t=t.next}while(t!==e);if(!s)return null;let o=s,l=s.x,c=s.y,u=1/0,h;t=s;do r>=t.x&&t.x>=l&&r!==t.x&&Es(a<c?r:n,a,l,c,a<c?n:r,a,t.x,t.y)&&(h=Math.abs(a-t.y)/(r-t.x),Er(t,i)&&(h<u||h===u&&(t.x>s.x||t.x===s.x&&px(s,t)))&&(s=t,u=h)),t=t.next;while(t!==o);return s}function px(i,e){return Ct(i.prev,i,e.prev)<0&&Ct(e.next,i,i.next)<0}function mx(i,e,t,n){let s=i;do s.z===0&&(s.z=Uc(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,gx(s)}function gx(i){let e,t,n,s,r,a,o,l,c=1;do{for(t=i,i=null,r=null,a=0;t;){for(a++,n=t,o=0,e=0;e<c&&(o++,n=n.nextZ,!!n);e++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||t.z<=n.z)?(s=t,t=t.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;t=n}r.nextZ=null,c*=2}while(a>1);return i}function Uc(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function _x(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Es(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function yx(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!xx(i,e)&&(Er(i,e)&&Er(e,i)&&vx(i,e)&&(Ct(i.prev,i,e.prev)||Ct(i,e.prev,e))||To(i,e)&&Ct(i.prev,i,i.next)>0&&Ct(e.prev,e,e.next)>0)}function Ct(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function To(i,e){return i.x===e.x&&i.y===e.y}function af(i,e,t,n){let s=Aa(Ct(i,e,t)),r=Aa(Ct(i,e,n)),a=Aa(Ct(t,n,i)),o=Aa(Ct(t,n,e));return!!(s!==r&&a!==o||s===0&&Ea(i,t,e)||r===0&&Ea(i,n,e)||a===0&&Ea(t,i,n)||o===0&&Ea(t,e,n))}function Ea(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Aa(i){return i>0?1:i<0?-1:0}function xx(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&af(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function Er(i,e){return Ct(i.prev,i,i.next)<0?Ct(i,e,i.next)>=0&&Ct(i,i.prev,e)>=0:Ct(i,e,i.prev)<0||Ct(i,i.next,e)<0}function vx(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function of(i,e){let t=new Fc(i.i,i.x,i.y),n=new Fc(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Ed(i,e,t,n){let s=new Fc(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ar(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Fc(i,e,t){this.i=i,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function bx(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Ti=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];Ad(e),Rd(n,e);let a=e.length;t.forEach(Ad);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,Rd(n,t[l]);let o=rx.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Ad(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Rd(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Vs=class i extends Mt{constructor(e=new zs([new he(.5,.5),new he(-.5,.5),new he(-.5,-.5),new he(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new st(s,3)),this.setAttribute("uv",new st(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,u=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:f-.1,y=t.bevelOffset!==void 0?t.bevelOffset:0,_=t.bevelSegments!==void 0?t.bevelSegments:3,p=t.extrudePath,x=t.UVGenerator!==void 0?t.UVGenerator:Mx,b,g=!1,S,w,A,L;p&&(b=p.getSpacedPoints(u),g=!0,d=!1,S=p.computeFrenetFrames(u,!1),w=new O,A=new O,L=new O),d||(_=0,f=0,m=0,y=0);let v=o.extractPoints(c),M=v.shape,P=v.holes;if(!Ti.isClockWise(M)){M=M.reverse();for(let J=0,oe=P.length;J<oe;J++){let C=P[J];Ti.isClockWise(C)&&(P[J]=C.reverse())}}let N=Ti.triangulateShape(M,P),D=M;for(let J=0,oe=P.length;J<oe;J++){let C=P[J];M=M.concat(C)}function I(J,oe,C){return oe||console.error("THREE.ExtrudeGeometry: vec does not exist"),J.clone().addScaledVector(oe,C)}let F=M.length,$=N.length;function G(J,oe,C){let Ae,re,be,_e=J.x-oe.x,Be=J.y-oe.y,Ee=C.x-J.x,R=C.y-J.y,T=_e*_e+Be*Be,X=_e*R-Be*Ee;if(Math.abs(X)>Number.EPSILON){let ne=Math.sqrt(T),le=Math.sqrt(Ee*Ee+R*R),ie=oe.x-Be/ne,Le=oe.y+_e/ne,ve=C.x-R/le,Re=C.y+Ee/le,nt=((ve-ie)*R-(Re-Le)*Ee)/(_e*R-Be*Ee);Ae=ie+_e*nt-J.x,re=Le+Be*nt-J.y;let pe=Ae*Ae+re*re;if(pe<=2)return new he(Ae,re);be=Math.sqrt(pe/2)}else{let ne=!1;_e>Number.EPSILON?Ee>Number.EPSILON&&(ne=!0):_e<-Number.EPSILON?Ee<-Number.EPSILON&&(ne=!0):Math.sign(Be)===Math.sign(R)&&(ne=!0),ne?(Ae=-Be,re=_e,be=Math.sqrt(T)):(Ae=_e,re=Be,be=Math.sqrt(T/2))}return new he(Ae/be,re/be)}let ae=[];for(let J=0,oe=D.length,C=oe-1,Ae=J+1;J<oe;J++,C++,Ae++)C===oe&&(C=0),Ae===oe&&(Ae=0),ae[J]=G(D[J],D[C],D[Ae]);let ce=[],fe,Ie=ae.concat();for(let J=0,oe=P.length;J<oe;J++){let C=P[J];fe=[];for(let Ae=0,re=C.length,be=re-1,_e=Ae+1;Ae<re;Ae++,be++,_e++)be===re&&(be=0),_e===re&&(_e=0),fe[Ae]=G(C[Ae],C[be],C[_e]);ce.push(fe),Ie=Ie.concat(fe)}for(let J=0;J<_;J++){let oe=J/_,C=f*Math.cos(oe*Math.PI/2),Ae=m*Math.sin(oe*Math.PI/2)+y;for(let re=0,be=D.length;re<be;re++){let _e=I(D[re],ae[re],Ae);B(_e.x,_e.y,-C)}for(let re=0,be=P.length;re<be;re++){let _e=P[re];fe=ce[re];for(let Be=0,Ee=_e.length;Be<Ee;Be++){let R=I(_e[Be],fe[Be],Ae);B(R.x,R.y,-C)}}}let Qe=m+y;for(let J=0;J<F;J++){let oe=d?I(M[J],Ie[J],Qe):M[J];g?(A.copy(S.normals[0]).multiplyScalar(oe.x),w.copy(S.binormals[0]).multiplyScalar(oe.y),L.copy(b[0]).add(A).add(w),B(L.x,L.y,L.z)):B(oe.x,oe.y,0)}for(let J=1;J<=u;J++)for(let oe=0;oe<F;oe++){let C=d?I(M[oe],Ie[oe],Qe):M[oe];g?(A.copy(S.normals[J]).multiplyScalar(C.x),w.copy(S.binormals[J]).multiplyScalar(C.y),L.copy(b[J]).add(A).add(w),B(L.x,L.y,L.z)):B(C.x,C.y,h/u*J)}for(let J=_-1;J>=0;J--){let oe=J/_,C=f*Math.cos(oe*Math.PI/2),Ae=m*Math.sin(oe*Math.PI/2)+y;for(let re=0,be=D.length;re<be;re++){let _e=I(D[re],ae[re],Ae);B(_e.x,_e.y,h+C)}for(let re=0,be=P.length;re<be;re++){let _e=P[re];fe=ce[re];for(let Be=0,Ee=_e.length;Be<Ee;Be++){let R=I(_e[Be],fe[Be],Ae);g?B(R.x,R.y+b[u-1].y,b[u-1].x+C):B(R.x,R.y,h+C)}}}ee(),ue();function ee(){let J=s.length/3;if(d){let oe=0,C=F*oe;for(let Ae=0;Ae<$;Ae++){let re=N[Ae];Y(re[2]+C,re[1]+C,re[0]+C)}oe=u+_*2,C=F*oe;for(let Ae=0;Ae<$;Ae++){let re=N[Ae];Y(re[0]+C,re[1]+C,re[2]+C)}}else{for(let oe=0;oe<$;oe++){let C=N[oe];Y(C[2],C[1],C[0])}for(let oe=0;oe<$;oe++){let C=N[oe];Y(C[0]+F*u,C[1]+F*u,C[2]+F*u)}}n.addGroup(J,s.length/3-J,0)}function ue(){let J=s.length/3,oe=0;k(D,oe),oe+=D.length;for(let C=0,Ae=P.length;C<Ae;C++){let re=P[C];k(re,oe),oe+=re.length}n.addGroup(J,s.length/3-J,1)}function k(J,oe){let C=J.length;for(;--C>=0;){let Ae=C,re=C-1;re<0&&(re=J.length-1);for(let be=0,_e=u+_*2;be<_e;be++){let Be=F*be,Ee=F*(be+1),R=oe+Ae+Be,T=oe+re+Be,X=oe+re+Ee,ne=oe+Ae+Ee;de(R,T,X,ne)}}}function B(J,oe,C){l.push(J),l.push(oe),l.push(C)}function Y(J,oe,C){me(J),me(oe),me(C);let Ae=s.length/3,re=x.generateTopUV(n,s,Ae-3,Ae-2,Ae-1);ge(re[0]),ge(re[1]),ge(re[2])}function de(J,oe,C,Ae){me(J),me(oe),me(Ae),me(oe),me(C),me(Ae);let re=s.length/3,be=x.generateSideWallUV(n,s,re-6,re-3,re-2,re-1);ge(be[0]),ge(be[1]),ge(be[3]),ge(be[1]),ge(be[2]),ge(be[3])}function me(J){s.push(l[J*3+0]),s.push(l[J*3+1]),s.push(l[J*3+2])}function ge(J){r.push(J.x),r.push(J.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Sx(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];n.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Nc[s.type]().fromJSON(s)),new i(n,e.options)}},Mx={generateTopUV:function(i,e,t,n,s){let r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],u=e[s*3+1];return[new he(r,a),new he(o,l),new he(c,u)]},generateSideWallUV:function(i,e,t,n,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],u=e[n*3+1],h=e[n*3+2],d=e[s*3],f=e[s*3+1],m=e[s*3+2],y=e[r*3],_=e[r*3+1],p=e[r*3+2];return Math.abs(o-u)<Math.abs(a-c)?[new he(a,1-l),new he(c,1-h),new he(d,1-m),new he(y,1-p)]:[new he(o,1-l),new he(u,1-h),new he(f,1-m),new he(_,1-p)]}};function Sx(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Ki=class i extends Mt{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],u=[],h=e,d=(t-e)/s,f=new O,m=new he;for(let y=0;y<=s;y++){for(let _=0;_<=n;_++){let p=r+_/n*a;f.x=h*Math.cos(p),f.y=h*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),m.x=(f.x/t+1)/2,m.y=(f.y/t+1)/2,u.push(m.x,m.y)}h+=d}for(let y=0;y<s;y++){let _=y*(n+1);for(let p=0;p<n;p++){let x=p+_,b=x,g=x+n+1,S=x+n+2,w=x+1;o.push(b,g,w),o.push(g,S,w)}}this.setIndex(o),this.setAttribute("position",new st(l,3)),this.setAttribute("normal",new st(c,3)),this.setAttribute("uv",new st(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},oo=class i extends Mt{constructor(e=new zs([new he(0,.5),new he(-.5,-.5),new he(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let u=0;u<e.length;u++)c(e[u]),this.addGroup(o,l,u),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new st(s,3)),this.setAttribute("normal",new st(r,3)),this.setAttribute("uv",new st(a,2));function c(u){let h=s.length/3,d=u.extractPoints(t),f=d.shape,m=d.holes;Ti.isClockWise(f)===!1&&(f=f.reverse());for(let _=0,p=m.length;_<p;_++){let x=m[_];Ti.isClockWise(x)===!0&&(m[_]=x.reverse())}let y=Ti.triangulateShape(f,m);for(let _=0,p=m.length;_<p;_++){let x=m[_];f=f.concat(x)}for(let _=0,p=f.length;_<p;_++){let x=f[_];s.push(x.x,x.y,0),r.push(0,0,1),a.push(x.x,x.y)}for(let _=0,p=y.length;_<p;_++){let x=y[_],b=x[0]+h,g=x[1]+h,S=x[2]+h;n.push(b,g,S),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return wx(t,e)}static fromJSON(e,t){let n=[];for(let s=0,r=e.shapes.length;s<r;s++){let a=t[e.shapes[s]];n.push(a)}return new i(n,e.curveSegments)}};function wx(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){let s=i[t];e.shapes.push(s.uuid)}else e.shapes.push(i.uuid);return e}var Ei=class i extends Mt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,u=[],h=new O,d=new O,f=[],m=[],y=[],_=[];for(let p=0;p<=n;p++){let x=[],b=p/n,g=0;p===0&&a===0?g=.5/t:p===n&&l===Math.PI&&(g=-.5/t);for(let S=0;S<=t;S++){let w=S/t;h.x=-e*Math.cos(s+w*r)*Math.sin(a+b*o),h.y=e*Math.cos(a+b*o),h.z=e*Math.sin(s+w*r)*Math.sin(a+b*o),m.push(h.x,h.y,h.z),d.copy(h).normalize(),y.push(d.x,d.y,d.z),_.push(w+g,1-b),x.push(c++)}u.push(x)}for(let p=0;p<n;p++)for(let x=0;x<t;x++){let b=u[p][x+1],g=u[p][x],S=u[p+1][x],w=u[p+1][x+1];(p!==0||a>0)&&f.push(b,g,w),(p!==n-1||l<Math.PI)&&f.push(g,S,w)}this.setIndex(f),this.setAttribute("position",new st(m,3)),this.setAttribute("normal",new st(y,3)),this.setAttribute("uv",new st(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var lo=class i extends Mt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let a=[],o=[],l=[],c=[],u=new O,h=new O,d=new O;for(let f=0;f<=n;f++)for(let m=0;m<=s;m++){let y=m/s*r,_=f/n*Math.PI*2;h.x=(e+t*Math.cos(_))*Math.cos(y),h.y=(e+t*Math.cos(_))*Math.sin(y),h.z=t*Math.sin(_),o.push(h.x,h.y,h.z),u.x=e*Math.cos(y),u.y=e*Math.sin(y),d.subVectors(h,u).normalize(),l.push(d.x,d.y,d.z),c.push(m/s),c.push(f/n)}for(let f=1;f<=n;f++)for(let m=1;m<=s;m++){let y=(s+1)*f+m-1,_=(s+1)*(f-1)+m-1,p=(s+1)*(f-1)+m,x=(s+1)*f+m;a.push(y,_,x),a.push(_,p,x)}this.setIndex(a),this.setAttribute("position",new st(o,3)),this.setAttribute("normal",new st(l,3)),this.setAttribute("uv",new st(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var pt=class extends cn{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new He(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new He(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qd,this.normalScale=new he(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Un,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},hn=class extends pt{static get type(){return"MeshPhysicalMaterial"}constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new he(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Dt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new He(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new He(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new He(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Ws=class extends Gs{static get type(){return"LineDashedMaterial"}constructor(e){super(),this.isLineDashedMaterial=!0,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function Ra(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Tx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ex(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function Cd(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function lf(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push.apply(t,a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var Ai=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break t}a=n,n=0;break n}break e}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},kc=class extends Ai{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ss,endingEnd:Ss}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case ws:r=e,o=2*t-n;break;case Na:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ws:a=e,l=2*n-t;break;case Na:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,u=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-t)/(s-t),y=m*m,_=y*m,p=-d*_+2*d*y-d*m,x=(1+d)*_+(-1.5-2*d)*y+(-.5+d)*m+1,b=(-1-f)*_+(1.5+f)*y+.5*m,g=f*_-f*y;for(let S=0;S!==o;++S)r[S]=p*a[u+S]+x*a[c+S]+b*a[l+S]+g*a[h+S];return r}},co=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=(n-t)/(s-t),h=1-u;for(let d=0;d!==o;++d)r[d]=a[c+d]*h+a[l+d]*u;return r}},Bc=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},_n=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ra(t,this.TimeBufferType),this.values=Ra(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ra(e.times,Array),values:Ra(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Bc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new co(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new kc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Us:t=this.InterpolantFactoryMethodDiscrete;break;case Fs:t=this.InterpolantFactoryMethodLinear;break;case Yo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Us;case this.InterpolantFactoryMethodLinear:return Fs;case this.InterpolantFactoryMethodSmooth:return Yo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Tx(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Yo,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],u=e[o+1];if(c!==u&&(o!==1||c!==e[0]))if(s)l=!0;else{let h=o*n,d=h-n,f=h+n;for(let m=0;m!==n;++m){let y=t[h+m];if(y!==t[d+m]||y!==t[f+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*n,d=a*n;for(let f=0;f!==n;++f)t[d+f]=t[h+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};_n.prototype.TimeBufferType=Float32Array;_n.prototype.ValueBufferType=Float32Array;_n.prototype.DefaultInterpolation=Fs;var Ri=class extends _n{constructor(e,t,n){super(e,t,n)}};Ri.prototype.ValueTypeName="bool";Ri.prototype.ValueBufferType=Array;Ri.prototype.DefaultInterpolation=Us;Ri.prototype.InterpolantFactoryMethodLinear=void 0;Ri.prototype.InterpolantFactoryMethodSmooth=void 0;var ho=class extends _n{};ho.prototype.ValueTypeName="color";var li=class extends _n{};li.prototype.ValueTypeName="number";var Hc=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let u=c+o;c!==u;c+=4)Ht.slerpFlat(r,0,a,c-o,a,c,l);return r}},Bn=class extends _n{InterpolantFactoryMethodLinear(e){return new Hc(this.times,this.values,this.getValueSize(),e)}};Bn.prototype.ValueTypeName="quaternion";Bn.prototype.InterpolantFactoryMethodSmooth=void 0;var Ci=class extends _n{constructor(e,t,n){super(e,t,n)}};Ci.prototype.ValueTypeName="string";Ci.prototype.ValueBufferType=Array;Ci.prototype.DefaultInterpolation=Us;Ci.prototype.InterpolantFactoryMethodLinear=void 0;Ci.prototype.InterpolantFactoryMethodSmooth=void 0;var Hn=class extends _n{};Hn.prototype.ValueTypeName="vector";var Zi=class{constructor(e="",t=-1,n=[],s=ah){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=pn(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(Rx(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let r=0,a=n.length;r!==a;++r)t.push(_n.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let u=Ex(l);l=Cd(l,1,u),c=Cd(c,1,u),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new li(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],u=c.name.match(r);if(u&&u.length>1){let h=u[1],d=s[h];d||(s[h]=d=[]),d.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let n=function(h,d,f,m,y){if(f.length!==0){let _=[],p=[];lf(f,_,p,m),_.length!==0&&y.push(new h(d,_,p))}},s=[],r=e.name||"default",a=e.fps||30,o=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let h=0;h<c.length;h++){let d=c[h].keys;if(!(!d||d.length===0))if(d[0].morphTargets){let f={},m;for(m=0;m<d.length;m++)if(d[m].morphTargets)for(let y=0;y<d[m].morphTargets.length;y++)f[d[m].morphTargets[y]]=-1;for(let y in f){let _=[],p=[];for(let x=0;x!==d[m].morphTargets.length;++x){let b=d[m];_.push(b.time),p.push(b.morphTarget===y?1:0)}s.push(new li(".morphTargetInfluence["+y+"]",_,p))}l=f.length*a}else{let f=".bones["+t[h].name+"]";n(Hn,f+".position",d,"pos",s),n(Bn,f+".quaternion",d,"rot",s),n(Hn,f+".scale",d,"scl",s)}}return s.length===0?null:new this(r,l,s,o)}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function Ax(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return li;case"vector":case"vector2":case"vector3":case"vector4":return Hn;case"color":return ho;case"quaternion":return Bn;case"bool":case"boolean":return Ri;case"string":return Ci}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Rx(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Ax(i.type);if(i.times===void 0){let t=[],n=[];lf(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}var Mi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},Gc=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){let h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){let f=c[h],m=c[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return m}return null}}},Cx=new Gc,ci=class{constructor(e){this.manager=e!==void 0?e:Cx,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};ci.DEFAULT_MATERIAL_NAME="__DEFAULT";var Jn={},zc=class extends Error{constructor(e,t){super(e),this.response=t}},Rr=class extends ci{constructor(e){super(e)}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Mi.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Jn[e]!==void 0){Jn[e].push({onLoad:t,onProgress:n,onError:s});return}Jn[e]=[],Jn[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let u=Jn[e],h=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,m=f!==0,y=0,_=new ReadableStream({start(p){x();function x(){h.read().then(({done:b,value:g})=>{if(b)p.close();else{y+=g.byteLength;let S=new ProgressEvent("progress",{lengthComputable:m,loaded:y,total:f});for(let w=0,A=u.length;w<A;w++){let L=u[w];L.onProgress&&L.onProgress(S)}p.enqueue(g),x()}},b=>{p.error(b)})}}});return new Response(_)}else throw new zc(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,o));case"json":return c.json();default:if(o===void 0)return c.text();{let h=/charset="?([^;"\s]*)"?/i.exec(o),d=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(m=>f.decode(m))}}}).then(c=>{Mi.add(e,c);let u=Jn[e];delete Jn[e];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onLoad&&f.onLoad(c)}}).catch(c=>{let u=Jn[e];if(u===void 0)throw this.manager.itemError(e),c;delete Jn[e];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var Vc=class extends ci{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Mi.get(e);if(a!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a;let o=gr("img");function l(){u(),Mi.add(e,this),t&&t(this),r.manager.itemEnd(e)}function c(h){u(),s&&s(h),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(e),o.src=e,o}};var uo=class extends ci{constructor(e){super(e)}load(e,t,n,s){let r=new Gt,a=new Vc(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Xs=class extends Pt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new He(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},fo=class extends Xs{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Pt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new He(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},El=new We,Pd=new O,Id=new O,Cr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new he(512,512),this.map=null,this.mapPass=null,this.matrix=new We,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yr,this._frameExtents=new he(1,1),this._viewportCount=1,this._viewports=[new ct(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Pd.setFromMatrixPosition(e.matrixWorld),t.position.copy(Pd),Id.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Id),t.updateMatrixWorld(),El.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(El),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(El)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Wc=class extends Cr{constructor(){super(new Nt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=ks*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},po=class extends Xs{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Pt.DEFAULT_UP),this.updateMatrix(),this.target=new Pt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Wc}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Ld=new We,rr=new O,Al=new O,Xc=class extends Cr{constructor(){super(new Nt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new he(4,2),this._viewportCount=6,this._viewports=[new ct(2,1,1,1),new ct(0,1,1,1),new ct(3,1,1,1),new ct(1,1,1,1),new ct(3,0,1,1),new ct(1,0,1,1)],this._cubeDirections=[new O(1,0,0),new O(-1,0,0),new O(0,0,1),new O(0,0,-1),new O(0,1,0),new O(0,-1,0)],this._cubeUps=[new O(0,1,0),new O(0,1,0),new O(0,1,0),new O(0,1,0),new O(0,0,1),new O(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),rr.setFromMatrixPosition(e.matrixWorld),n.position.copy(rr),Al.copy(n.position),Al.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Al),n.updateMatrixWorld(),s.makeTranslation(-rr.x,-rr.y,-rr.z),Ld.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ld)}},mo=class extends Xs{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Xc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},$c=class extends Cr{constructor(){super(new Hs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ji=class extends Xs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Pt.DEFAULT_UP),this.updateMatrix(),this.target=new Pt,this.shadow=new $c}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Pi=class{static decodeText(e){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,s=e.length;n<s;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var go=class extends ci{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Mi.get(e);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{t&&t(c),r.manager.itemEnd(e)}).catch(c=>{s&&s(c)});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Mi.add(e,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Mi.remove(e),r.manager.itemError(e),r.manager.itemEnd(e)});Mi.add(e,l),r.manager.itemStart(e)}};var Yc=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let s,r,a;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:s=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,s=this.valueSize,r=e*s+s,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==s;++o)n[r+o]=n[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(n,r,0,o,s)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,s=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,s=e*t+t,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=t*this._origIndex;this._mixBufferRegion(n,s,l,1-r,t)}a>0&&this._mixBufferRegionAdditive(n,s,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){o.setValue(n,s);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,s=n*this._origIndex;e.getValue(t,s);for(let r=n,a=s;r!==a;++r)t[r]=t[s+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,s,r){if(s>=.5)for(let a=0;a!==r;++a)e[t+a]=e[n+a]}_slerp(e,t,n,s){Ht.slerpFlat(e,t,e,t,e,n,s)}_slerpAdditive(e,t,n,s,r){let a=this._workIndex*r;Ht.multiplyQuaternionsFlat(e,a,e,t,e,n),Ht.slerpFlat(e,t,e,t,e,a,s)}_lerp(e,t,n,s,r){let a=1-s;for(let o=0;o!==r;++o){let l=t+o;e[l]=e[l]*a+e[n+o]*s}}_lerpAdditive(e,t,n,s,r){for(let a=0;a!==r;++a){let o=t+a;e[o]=e[o]+e[n+a]*s}}},hh="\\[\\]\\.:\\/",Px=new RegExp("["+hh+"]","g"),uh="[^"+hh+"]",Ix="[^"+hh.replace("\\.","")+"]",Lx=/((?:WC+[\/:])*)/.source.replace("WC",uh),Dx=/(WCOD+)?/.source.replace("WCOD",Ix),Nx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",uh),Ox=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",uh),Ux=new RegExp("^"+Lx+Dx+Nx+Ox+"$"),Fx=["material","materials","bones","map"],qc=class{constructor(e,t,n){let s=n||_t.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},_t=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Px,"")}static parseTrackName(e){let t=Ux.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Fx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_t.Composite=qc;_t.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_t.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_t.prototype.GetterByBindingType=[_t.prototype._getValue_direct,_t.prototype._getValue_array,_t.prototype._getValue_arrayElement,_t.prototype._getValue_toArray];_t.prototype.SetterByBindingTypeAndVersioning=[[_t.prototype._setValue_direct,_t.prototype._setValue_direct_setNeedsUpdate,_t.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_array,_t.prototype._setValue_array_setNeedsUpdate,_t.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_arrayElement,_t.prototype._setValue_arrayElement_setNeedsUpdate,_t.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_t.prototype._setValue_fromArray,_t.prototype._setValue_fromArray_setNeedsUpdate,_t.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Kc=class{constructor(e,t,n=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=s;let r=t.tracks,a=r.length,o=new Array(a),l={endingStart:Ss,endingEnd:Ss};for(let c=0;c!==a;++c){let u=r[c].createInterpolant(null);o[c]=u,u.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=Sp,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n){if(e.fadeOut(t),this.fadeIn(t),n){let s=this._clip.duration,r=e._clip.duration,a=r/s,o=s/r;e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,n){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let s=this._mixer,r=s.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=s._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+n,c[0]=e/a,c[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,s){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let l=(e-r)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Tp:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(a),c[u].accumulateAdditive(o);break;case ah:default:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(a),c[u].accumulate(s,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,s=this.time+e,r=this._loopCount,a=n===wp;if(e===0)return r===-1?s:a&&(r&1)===1?t-s:s;if(n===Mp){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),s>=t||s<0){let o=Math.floor(s/t);s-=t*o,r+=Math.abs(o);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=s;if(a&&(r&1)===1)return t-s}return s}_setEndings(e,t,n){let s=this._interpolantSettings;n?(s.endingStart=ws,s.endingEnd=ws):(e?s.endingStart=this.zeroSlopeAtStart?ws:Ss:s.endingStart=Na,t?s.endingEnd=this.zeroSlopeAtEnd?ws:Ss:s.endingEnd=Na)}_scheduleFading(e,t,n){let s=this._mixer,r=s.time,a=this._weightInterpolant;a===null&&(a=s._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=t,o[1]=r+e,l[1]=n,this}},kx=new Float32Array(1),Pr=class extends On{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let n=e._localRoot||this._root,s=e._clip.tracks,r=s.length,a=e._propertyBindings,o=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName,u=c[l];u===void 0&&(u={},c[l]=u);for(let h=0;h!==r;++h){let d=s[h],f=d.name,m=u[f];if(m!==void 0)++m.referenceCount,a[h]=m;else{if(m=a[h],m!==void 0){m._cacheIndex===null&&(++m.referenceCount,this._addInactiveBinding(m,l,f));continue}let y=t&&t._propertyBindings[h].binding.parsedPath;m=new Yc(_t.create(n,f,y),d.ValueTypeName,d.getValueSize()),++m.referenceCount,this._addInactiveBinding(m,l,f),a[h]=m}o[h].resultBuffer=m.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip[s];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,n)}let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let s=this._actions,r=this._actionsByClip,a=r[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=s.length,s.push(e),a.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],s=e._cacheIndex;n._cacheIndex=s,t[s]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,a=this._actionsByClip,o=a[r],l=o.knownActions,c=l[l.length-1],u=e._byClipCacheIndex;c._byClipCacheIndex=u,l[u]=c,l.pop(),e._byClipCacheIndex=null;let h=o.actionByRoot,d=(e._localRoot||this._root).uuid;delete h[d],l.length===0&&delete a[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let s=this._bindingsByRootAndName,r=this._bindings,a=s[t];a===void 0&&(a={},s[t]=a),a[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,s=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[s],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete o[r],Object.keys(o).length===0&&delete a[s]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new co(new Float32Array(2),new Float32Array(2),1,kx),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let s=t||this._root,r=s.uuid,a=typeof e=="string"?Zi.findByName(s,e):e,o=a!==null?a.uuid:e,l=this._actionsByClip[o],c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=ah),l!==void 0){let h=l.actionByRoot[r];if(h!==void 0&&h.blendMode===n)return h;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let u=new Kc(this,a,t,n);return this._bindAction(u,c),this._addInactiveAction(u,o,r),u}existingAction(e,t){let n=t||this._root,s=n.uuid,r=typeof e=="string"?Zi.findByName(n,e):e,a=r?r.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[s]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,s=this.time+=e,r=Math.sign(e),a=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(s,e,r,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,s=this._actionsByClip,r=s[n];if(r!==void 0){let a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let u=c._cacheIndex,h=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,h._cacheIndex=u,t[u]=h,t.pop(),this._removeInactiveBindingsForAction(c)}delete s[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,l=o[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let s=this._bindingsByRootAndName,r=s[t];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var Dd=new We,_o=class{constructor(e,t,n=0,s=1/0){this.ray=new ri(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new _r,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Dd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Dd),this}intersectObject(e,t=!0,n=[]){return Zc(e,this,n,t),n.sort(Nd),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Zc(e[s],this,n,t);return n.sort(Nd),n}};function Nd(i,e){return i.distance-e.distance}function Zc(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Zc(r[a],e,t,!0)}}var Ir=class{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Dt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var yo=class extends On{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var hf={type:"change"},fh={type:"start"},df={type:"end"},Eo=new ri,uf=new on,Bx=Math.cos(70*So.DEG2RAD),Ft=new O,nn=2*Math.PI,gt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},dh=1e-6,Ao=class extends yo{constructor(e,t=null){super(e,t),this.state=gt.NONE,this.enabled=!0,this.target=new O,this.cursor=new O,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ji.ROTATE,MIDDLE:Ji.DOLLY,RIGHT:Ji.PAN},this.touches={ONE:Qi.ROTATE,TWO:Qi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new O,this._lastQuaternion=new Ht,this._lastTargetPosition=new O,this._quat=new Ht().setFromUnitVectors(e.up,new O(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Ir,this._sphericalDelta=new Ir,this._scale=1,this._panOffset=new O,this._rotateStart=new he,this._rotateEnd=new he,this._rotateDelta=new he,this._panStart=new he,this._panEnd=new he,this._panDelta=new he,this._dollyStart=new he,this._dollyEnd=new he,this._dollyDelta=new he,this._dollyDirection=new O,this._mouse=new he,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Gx.bind(this),this._onPointerDown=Hx.bind(this),this._onPointerUp=zx.bind(this),this._onContextMenu=Kx.bind(this),this._onMouseWheel=Xx.bind(this),this._onKeyDown=$x.bind(this),this._onTouchStart=Yx.bind(this),this._onTouchMove=qx.bind(this),this._onMouseDown=Vx.bind(this),this._onMouseMove=Wx.bind(this),this._interceptControlDown=Zx.bind(this),this._interceptControlUp=jx.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(hf),this.update(),this.state=gt.NONE}update(e=null){let t=this.object.position;Ft.copy(t).sub(this.target),Ft.applyQuaternion(this._quat),this._spherical.setFromVector3(Ft),this.autoRotate&&this.state===gt.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=nn:n>Math.PI&&(n-=nn),s<-Math.PI?s+=nn:s>Math.PI&&(s-=nn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(Ft.setFromSpherical(this._spherical),Ft.applyQuaternion(this._quatInverse),t.copy(this.target).add(Ft),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=Ft.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new O(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new O(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=Ft.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Eo.origin.copy(this.object.position),Eo.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Eo.direction))<Bx?this.object.lookAt(this.target):(uf.setFromNormalAndCoplanarPoint(this.object.up,this.target),Eo.intersectPlane(uf,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>dh||8*(1-this._lastQuaternion.dot(this.object.quaternion))>dh||this._lastTargetPosition.distanceToSquared(this.target)>dh?(this.dispatchEvent(hf),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?nn/60*this.autoRotateSpeed*e:nn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){Ft.setFromMatrixColumn(t,0),Ft.multiplyScalar(-e),this._panOffset.add(Ft)}_panUp(e,t){this.screenSpacePanning===!0?Ft.setFromMatrixColumn(t,1):(Ft.setFromMatrixColumn(t,0),Ft.crossVectors(this.object.up,Ft)),Ft.multiplyScalar(e),this._panOffset.add(Ft)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Ft.copy(s).sub(this.target);let r=Ft.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(nn*this._rotateDelta.x/t.clientHeight),this._rotateUp(nn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(-nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(-nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(nn*this._rotateDelta.x/t.clientHeight),this._rotateUp(nn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new he,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Hx(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function Gx(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function zx(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(df),this.state=gt.NONE;break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function Vx(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Ji.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=gt.DOLLY;break;case Ji.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=gt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=gt.ROTATE}break;case Ji.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=gt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=gt.PAN}break;default:this.state=gt.NONE}this.state!==gt.NONE&&this.dispatchEvent(fh)}function Wx(i){switch(this.state){case gt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case gt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case gt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Xx(i){this.enabled===!1||this.enableZoom===!1||this.state!==gt.NONE||(i.preventDefault(),this.dispatchEvent(fh),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(df))}function $x(i){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(i)}function Yx(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Qi.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=gt.TOUCH_ROTATE;break;case Qi.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=gt.TOUCH_PAN;break;default:this.state=gt.NONE}break;case 2:switch(this.touches.TWO){case Qi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=gt.TOUCH_DOLLY_PAN;break;case Qi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=gt.TOUCH_DOLLY_ROTATE;break;default:this.state=gt.NONE}break;default:this.state=gt.NONE}this.state!==gt.NONE&&this.dispatchEvent(fh)}function qx(i){switch(this._trackPointer(i),this.state){case gt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case gt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case gt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case gt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=gt.NONE}}function Kx(i){this.enabled!==!1&&i.preventDefault()}function Zx(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function jx(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function ph(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new Mt,c=0;for(let u=0;u<i.length;++u){let h=i[u],d=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in h.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(h.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in h.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(h.morphAttributes[f])}if(e){let f;if(t)f=h.index.count;else if(h.attributes.position!==void 0)f=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,u),c+=f}}if(t){let u=0,h=[];for(let d=0;d<i.length;++d){let f=i[d].index;for(let m=0;m<f.count;++m)h.push(f.getX(m)+u);u+=i[d].attributes.position.count}l.setIndex(h)}for(let u in r){let h=ff(r[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,h)}for(let u in a){let h=a[u][0].length;if(h===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let d=0;d<h;++d){let f=[];for(let y=0;y<a[u].length;++y)f.push(a[u][y][d]);let m=ff(f);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(m)}}return l}function ff(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){let u=i[c];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=u.gpuType),s!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}let a=new e(r),o=new vt(a,t,n),l=0;for(let c=0;c<i.length;++c){let u=i[c];if(u.isInterleavedBufferAttribute){let h=l/t;for(let d=0,f=u.count;d<f;d++)for(let m=0;m<t;m++){let y=u.getComponent(d,m);o.setComponent(d+h,m,y)}}else a.set(u.array,l);l+=u.count*t}return s!==void 0&&(o.gpuType=s),o}function mh(i,e){if(e===Yd)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Dr||e===bo){let t=i.getIndex();if(t===null){let a=[],o=i.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);i.setIndex(a),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===Dr)for(let a=1;a<=n;a++)s.push(t.getX(0)),s.push(t.getX(a)),s.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(s.push(t.getX(a)),s.push(t.getX(a+1)),s.push(t.getX(a+2))):(s.push(t.getX(a+2)),s.push(t.getX(a+1)),s.push(t.getX(a)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}var Ro=class extends ci{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Mh(t)}),this.register(function(t){return new Sh(t)}),this.register(function(t){return new Lh(t)}),this.register(function(t){return new Dh(t)}),this.register(function(t){return new Nh(t)}),this.register(function(t){return new Th(t)}),this.register(function(t){return new Eh(t)}),this.register(function(t){return new Ah(t)}),this.register(function(t){return new Rh(t)}),this.register(function(t){return new bh(t)}),this.register(function(t){return new Ch(t)}),this.register(function(t){return new wh(t)}),this.register(function(t){return new Ih(t)}),this.register(function(t){return new Ph(t)}),this.register(function(t){return new xh(t)}),this.register(function(t){return new Oh(t)}),this.register(function(t){return new Uh(t)})}load(e,t,n,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=Pi.extractUrlBase(e);a=Pi.resolveURL(c,this.path)}else a=Pi.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Rr(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(u){t(u),r.manager.itemEnd(e)},o)}catch(u){o(u)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===yf){try{a[tt.KHR_BINARY_GLTF]=new Fh(e)}catch(h){s&&s(h);return}r=JSON.parse(a[tt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Wh(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let h=this.pluginCallbacks[u](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[h.name]=h,a[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let h=r.extensionsUsed[u],d=r.extensionsRequired||[];switch(h){case tt.KHR_MATERIALS_UNLIT:a[h]=new vh;break;case tt.KHR_DRACO_MESH_COMPRESSION:a[h]=new kh(r,this.dracoLoader);break;case tt.KHR_TEXTURE_TRANSFORM:a[h]=new Bh;break;case tt.KHR_MESH_QUANTIZATION:a[h]=new Hh;break;default:d.indexOf(h)>=0&&o[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function Jx(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}var tt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},xh=class{constructor(e){this.parser=e,this.name=tt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,u=new He(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],Yt);let h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new ji(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new mo(u),c.distance=h;break;case"spot":c=new po(u),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),c.decay=2,hi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}},vh=class{constructor(){this.name=tt.KHR_MATERIALS_UNLIT}getMaterialType(){return bt}extendParams(e,t,n){let s=[];e.color=new He(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Yt),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Tt))}return Promise.all(s)}},bh=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},Mh=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){let o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new he(o,o)}return Promise.all(r)}},Sh=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_DISPERSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},wh=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}},Th=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_SHEEN}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new He(0,0,0),t.sheenRoughness=0,t.sheen=1;let a=s.extensions[this.name];if(a.sheenColorFactor!==void 0){let o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],Yt)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Tt)),a.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}},Eh=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}},Ah=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_VOLUME}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;let o=a.attenuationColor||[1,1,1];return t.attenuationColor=new He().setRGB(o[0],o[1],o[2],Yt),Promise.all(r)}},Rh=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_IOR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},Ch=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_SPECULAR}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));let o=a.specularColorFactor||[1,1,1];return t.specularColor=new He().setRGB(o[0],o[1],o[2],Yt),a.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Tt)),Promise.all(r)}},Ph=class{constructor(e){this.parser=e,this.name=tt.EXT_MATERIALS_BUMP}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}},Ih=class{constructor(e){this.parser=e,this.name=tt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:hn}extendMaterialParams(e,t){let n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();let r=[],a=s.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}},Lh=class{constructor(e){this.parser=e,this.name=tt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},Dh=class{constructor(e){this.parser=e,this.name=tt.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},Nh=class{constructor(e){this.parser=e,this.name=tt.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(s.extensionsRequired&&s.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},Oh=class{constructor(e){this.name=tt.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=s.byteOffset||0,c=s.byteLength||0,u=s.count,h=s.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(u,h,d,s.mode,s.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(u*h);return a.decodeGltfBuffer(new Uint8Array(f),u,h,d,s.mode,s.filter),f})})}else return null}},Uh=class{constructor(e){this.name=tt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==yn.TRIANGLES&&c.mode!==yn.TRIANGLE_STRIP&&c.mode!==yn.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(u=>(l[c]=u,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let u=c.pop(),h=u.isGroup?u.children:[u],d=c[0].count,f=[];for(let m of h){let y=new We,_=new O,p=new Ht,x=new O(1,1,1),b=new Za(m.geometry,m.material,d);for(let g=0;g<d;g++)l.TRANSLATION&&_.fromBufferAttribute(l.TRANSLATION,g),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,g),l.SCALE&&x.fromBufferAttribute(l.SCALE,g),b.setMatrixAt(g,y.compose(_,p,x));for(let g in l)if(g==="_COLOR_0"){let S=l[g];b.instanceColor=new Yi(S.array,S.itemSize,S.normalized)}else g!=="TRANSLATION"&&g!=="ROTATION"&&g!=="SCALE"&&m.geometry.setAttribute(g,l[g]);Pt.prototype.copy.call(b,m),this.parser.assignFinalMaterial(b),f.push(b)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}},yf="glTF",Nr=12,pf={JSON:1313821514,BIN:5130562},Fh=class{constructor(e){this.name=tt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Nr),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==yf)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Nr,r=new DataView(e,Nr),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===pf.JSON){let c=new Uint8Array(e,Nr+a,o);this.content=n.decode(c)}else if(l===pf.BIN){let c=Nr+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},kh=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=tt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let u in a){let h=zh[u]||u.toLowerCase();o[h]=a[u]}for(let u in e.attributes){let h=zh[u]||u.toLowerCase();if(a[u]!==void 0){let d=n.accessors[e.attributes[u]],f=Ys[d.componentType];c[h]=f.name,l[h]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(h,d){s.decodeDracoFile(u,function(f){for(let m in f.attributes){let y=f.attributes[m],_=l[m];_!==void 0&&(y.normalized=_)}h(f)},o,c,Yt,d)})})}},Bh=class{constructor(){this.name=tt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},Hh=class{constructor(){this.name=tt.KHR_MESH_QUANTIZATION}},Co=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,u=s-t,h=(n-t)/u,d=h*h,f=d*h,m=e*c,y=m-c,_=-2*f+3*d,p=f-d,x=1-_,b=p-d+h;for(let g=0;g!==o;g++){let S=a[y+g+o],w=a[y+g+l]*u,A=a[m+g+o],L=a[m+g]*u;r[g]=x*S+b*w+_*A+p*L}return r}},Qx=new Ht,Gh=class extends Co{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return Qx.fromArray(r).normalize().toArray(r),r}},yn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Ys={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},mf={9728:$t,9729:Qt,9984:Jc,9985:lr,9986:Ms,9987:Nn},gf={33071:ei,33648:pr,10497:Xi},gh={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},zh={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Ii={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},ev={CUBICSPLINE:void 0,LINEAR:Fs,STEP:Us},_h={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function tv(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new pt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:mn})),i.DefaultMaterial}function es(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function hi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function nv(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,u=e.length;c<u;c++){let h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let a=[],o=[],l=[];for(let c=0,u=e.length;c<u;c++){let h=e[c];if(n){let d=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;a.push(d)}if(s){let d=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;o.push(d)}if(r){let d=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let u=c[0],h=c[1],d=c[2];return n&&(i.morphAttributes.position=u),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function iv(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function sv(i){let e,t=i.extensions&&i.extensions[tt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+yh(t.attributes):e=i.indices+":"+yh(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+yh(i.targets[n]);return e}function yh(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Vh(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function rv(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var av=new We,Wh=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Jx,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?this.textureLoader=new uo(this.options.manager):this.textureLoader=new go(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Rr(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return es(r,o,s),hi(o,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,u]of a.children.entries())r(u,o.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[tt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){n.load(Pi.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=gh[s.type],o=Ys[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new vt(c,a,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=gh[s.type],c=Ys[s.componentType],u=c.BYTES_PER_ELEMENT,h=u*l,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,m=s.normalized===!0,y,_;if(f&&f!==h){let p=Math.floor(d/f),x="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+p+":"+s.count,b=t.cache.get(x);b||(y=new c(o,p*f,s.count*f/u),b=new xr(y,f/u),t.cache.add(x,b)),_=new vr(b,l,d%f/u,m)}else o===null?y=new c(s.count*l):y=new c(o,d,s.count*l),_=new vt(y,l,m);if(s.sparse!==void 0){let p=gh.SCALAR,x=Ys[s.sparse.indices.componentType],b=s.sparse.indices.byteOffset||0,g=s.sparse.values.byteOffset||0,S=new x(a[1],b,s.sparse.count*p),w=new c(a[2],g,s.sparse.count*l);o!==null&&(_=new vt(_.array.slice(),_.itemSize,_.normalized)),_.normalized=!1;for(let A=0,L=S.length;A<L;A++){let v=S[A];if(_.setX(v,w[A*l]),l>=2&&_.setY(v,w[A*l+1]),l>=3&&_.setZ(v,w[A*l+2]),l>=4&&_.setW(v,w[A*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}_.normalized=m}return _})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=a.name||o.name||"",u.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(u.name=o.uri);let d=(r.samplers||{})[a.sampler]||{};return u.magFilter=mf[d.magFilter]||Qt,u.minFilter=mf[d.minFilter]||Nn,u.wrapS=gf[d.wrapS]||Xi,u.wrapT=gf[d.wrapT]||Xi,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==$t&&u.minFilter!==Qt,s.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());let a=s.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(h){c=!0;let d=new Blob([h],{type:a.mimeType});return l=o.createObjectURL(d),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let u=Promise.resolve(l).then(function(h){return new Promise(function(d,f){let m=d;t.isImageBitmapLoader===!0&&(m=function(y){let _=new Gt(y);_.needsUpdate=!0,d(_)}),t.load(Pi.resolveURL(h,r.path),m,void 0,f)})}).then(function(h){return c===!0&&o.revokeObjectURL(l),hi(h,a),h.userData.mimeType=a.mimeType||rv(a.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=u,u}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[tt.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[tt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[tt.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Mr,cn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new Gs,cn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return pt}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],a,o={},l=r.extensions||{},c=[];if(l[tt.KHR_MATERIALS_UNLIT]){let h=s[tt.KHR_MATERIALS_UNLIT];a=h.getMaterialType(),c.push(h.extendParams(o,r,t))}else{let h=r.pbrMetallicRoughness||{};if(o.color=new He(1,1,1),o.opacity=1,Array.isArray(h.baseColorFactor)){let d=h.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],Yt),o.opacity=d[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",h.baseColorTexture,Tt)),o.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,o.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",h.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Rt);let u=r.alphaMode||_h.OPAQUE;if(u===_h.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,u===_h.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==bt&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new he(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;o.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&a!==bt&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==bt){let h=r.emissiveFactor;o.emissive=new He().setRGB(h[0],h[1],h[2],Yt)}return r.emissiveTexture!==void 0&&a!==bt&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Tt)),Promise.all(c).then(function(){let h=new a(o);return r.name&&(h.name=r.name),hi(h,r),t.associations.set(h,{materials:e}),r.extensions&&es(s,h,r),h})}createUniqueName(e){let t=_t.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[tt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return _f(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],u=sv(c),h=s[u];if(h)a.push(h.promise);else{let d;c.extensions&&c.extensions[tt.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=_f(new Mt,c,t),s[u]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let u=a[l].material===void 0?tv(this.cache):this.getDependency("material",a[l].material);o.push(u)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){let c=l.slice(0,l.length-1),u=l[l.length-1],h=[];for(let f=0,m=u.length;f<m;f++){let y=u[f],_=a[f],p,x=c[f];if(_.mode===yn.TRIANGLES||_.mode===yn.TRIANGLE_STRIP||_.mode===yn.TRIANGLE_FAN||_.mode===void 0)p=r.isSkinnedMesh===!0?new Ya(y,x):new Fe(y,x),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),_.mode===yn.TRIANGLE_STRIP?p.geometry=mh(p.geometry,bo):_.mode===yn.TRIANGLE_FAN&&(p.geometry=mh(p.geometry,Dr));else if(_.mode===yn.LINES)p=new Qa(y,x);else if(_.mode===yn.LINE_STRIP)p=new kn(y,x);else if(_.mode===yn.LINE_LOOP)p=new eo(y,x);else if(_.mode===yn.POINTS)p=new to(y,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+_.mode);Object.keys(p.geometry.morphAttributes).length>0&&iv(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),hi(p,r),_.extensions&&es(s,p,_),t.assignFinalMaterial(p),h.push(p)}for(let f=0,m=h.length;f<m;f++)t.associations.set(h[f],{meshes:e,primitives:f});if(h.length===1)return r.extensions&&es(s,h[0],r),h[0];let d=new Ze;r.extensions&&es(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,m=h.length;f<m;f++)d.add(h[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Nt(So.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Hs(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),hi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),a=s,o=[],l=[];for(let c=0,u=a.length;c<u;c++){let h=a[c];if(h){o.push(h);let d=new We;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Ka(o,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],u=[];for(let h=0,d=s.channels.length;h<d;h++){let f=s.channels[h],m=s.samplers[f.sampler],y=f.target,_=y.node,p=s.parameters!==void 0?s.parameters[m.input]:m.input,x=s.parameters!==void 0?s.parameters[m.output]:m.output;y.node!==void 0&&(a.push(this.getDependency("node",_)),o.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",x)),c.push(m),u.push(y))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(h){let d=h[0],f=h[1],m=h[2],y=h[3],_=h[4],p=[];for(let x=0,b=d.length;x<b;x++){let g=d[x],S=f[x],w=m[x],A=y[x],L=_[x];if(g===void 0)continue;g.updateMatrix&&g.updateMatrix();let v=n._createAnimationTracks(g,S,w,A,L);if(v)for(let M=0;M<v.length;M++)p.push(v[M])}return new Zi(r,void 0,p)})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,u=o.length;c<u;c++)a.push(n.getDependency("node",o[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let u=c[0],h=c[1],d=c[2];d!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(d,av)});for(let f=0,m=h.length;f<m;f++)u.add(h[f]);return u})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let u;if(r.isBone===!0?u=new br:c.length>1?u=new Ze:c.length===1?u=c[0]:u=new Pt,u!==c[0])for(let h=0,d=c.length;h<d;h++)u.add(c[h]);if(r.name&&(u.userData.name=r.name,u.name=a),hi(u,r),r.extensions&&es(n,u,r),r.matrix!==void 0){let h=new We;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);return s.associations.has(u)||s.associations.set(u,{}),s.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new Ze;n.name&&(r.name=s.createUniqueName(n.name)),hi(r,n),n.extensions&&es(t,r,n);let a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let u=0,h=l.length;u<h;u++)r.add(l[u]);let c=u=>{let h=new Map;for(let[d,f]of s.associations)(d instanceof cn||d instanceof Gt)&&h.set(d,f);return u.traverse(d=>{let f=s.associations.get(d);f!=null&&h.set(d,f)}),h};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let a=[],o=e.name?e.name:e.uuid,l=[];Ii[r.path]===Ii.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(o);let c;switch(Ii[r.path]){case Ii.weights:c=li;break;case Ii.rotation:c=Bn;break;case Ii.position:case Ii.scale:c=Hn;break;default:n.itemSize===1?c=li:c=Hn;break}let u=s.interpolation!==void 0?ev[s.interpolation]:Fs,h=this._getArrayFromAccessor(n);for(let d=0,f=l.length;d<f;d++){let m=new c(l[d]+"."+Ii[r.path],t.array,h,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(m),a.push(m)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Vh(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Bn?Gh:Co;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function ov(i,e,t){let n=e.attributes,s=new Zt;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new O(l[0],l[1],l[2]),new O(c[0],c[1],c[2])),o.normalized){let u=Vh(Ys[o.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new O,l=new O;for(let c=0,u=r.length;c<u;c++){let h=r[c];if(h.POSITION!==void 0){let d=t.json.accessors[h.POSITION],f=d.min,m=d.max;if(f!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(m[2]))),d.normalized){let y=Vh(Ys[d.componentType]);l.multiplyScalar(y)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;let a=new ln;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function _f(i,e,t){let n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){i.setAttribute(o,l)})}for(let a in n){let o=zh[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){let a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return it.workingColorSpace!==Yt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${it.workingColorSpace}" not supported.`),hi(i,e),ov(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?nv(i,e.targets,t):i})}function xf(i){let e=new Map,t=new Map,n=i.clone();return vf(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function vf(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)vf(i.children[n],e.children[n],t)}var bf=new Set,cv={matte:new pt({color:16777215,vertexColors:!0,roughness:.5,metalness:.05}),metallic:new pt({color:16777215,vertexColors:!0,roughness:.28,metalness:.55})};function At(i,e=bf,t=bf){if(!i)return;i.updateWorldMatrix(!0,!0);let n=i.matrixWorld.clone().invert(),s=new Map,r={matte:[],metallic:[]};function a(c){return!(!c||!c.isMeshStandardMaterial||c.transparent||c.opacity<.999||c.map||c.alphaMap||c.emissive&&c.emissiveIntensity>.01&&c.emissive.r+c.emissive.g+c.emissive.b>.02)}function o(c){for(let u of c.children)if(!e.has(u.name))if(u.isMesh&&!u.isSkinnedMesh&&u.children.length===0&&u.visible&&u.material&&!Array.isArray(u.material)&&!t.has(u.name))if(a(u.material)){let h=(u.material.metalness||0)>=.3?"metallic":"matte";r[h].push(u)}else{let h=s.get(u.material);h||(h=[],s.set(u.material,h)),h.push(u)}else u.children&&u.children.length>0&&o(u)}o(i);let l=new We;for(let c of["matte","metallic"]){let u=r[c];if(u.length<2)continue;let h=[],d=!1,f=!1,m=!0;for(let p of u){if(!p.geometry||!p.geometry.attributes||!p.geometry.attributes.position){m=!1;break}let x=p.geometry.index?p.geometry.toNonIndexed():p.geometry.clone();l.multiplyMatrices(n,p.matrixWorld),x.applyMatrix4(l),x.attributes.normal||x.computeVertexNormals();let b=x.attributes.position.count,g=new Float32Array(b*3),S=p.material.color;for(let w=0;w<b;w++)g[w*3]=S.r,g[w*3+1]=S.g,g[w*3+2]=S.b;for(let w of Object.keys(x.attributes))w!=="position"&&w!=="normal"&&x.deleteAttribute(w);x.setAttribute("color",new vt(g,3)),p.castShadow&&(d=!0),p.receiveShadow&&(f=!0),h.push(x)}if(!m||h.length<2){for(let p of h)p.dispose();continue}let y=ph(h,!1);for(let p of h)p.dispose();if(!y)continue;for(let p of u)p.parent&&p.parent.remove(p);let _=new Fe(y,cv[c]);_.castShadow=d,_.receiveShadow=f,i.add(_)}for(let[c,u]of s.entries()){if(u.length<2)continue;let h=[],d=!1,f=!1,m=!!c.map,y=!0;for(let b of u){if(!b.geometry||!b.geometry.attributes||!b.geometry.attributes.position){y=!1;break}let g=b.geometry.index?b.geometry.toNonIndexed():b.geometry.clone();l.multiplyMatrices(n,b.matrixWorld),g.applyMatrix4(l),g.attributes.normal||g.computeVertexNormals(),m&&!g.attributes.uv&&(m=!1),b.castShadow&&(d=!0),b.receiveShadow&&(f=!0),h.push(g)}if(!y||h.length<2){for(let b of h)b.dispose();continue}let _=!!(c.map&&m);for(let b of h)for(let g of Object.keys(b.attributes))g==="position"||g==="normal"||_&&g==="uv"||b.deleteAttribute(g);let p=ph(h,!1);for(let b of h)b.dispose();if(!p)continue;for(let b of u)b.parent&&b.parent.remove(b);let x=new Fe(p,c);x.castShadow=d,x.receiveShadow=f,i.add(x)}}function $h(i){return String(i||"").toLowerCase().replace(/[^a-z0-9]+/g,"")}var hv={minastirith:"Will Whitfoot",breeland:"Gaffer Gamgee",moria:"Alatar",rohan:"Gwaihir",rivendell:"Cirdan",mirkwood:"Radagast",erebor:"Galadriel",dale:"Gandalf",micheldelving:"Beorn",laketown:"Pallando",lothlorien:"Saruman",hobbiton:"King of the Dead",thorinshall:"Sauron",lindon:"Witch King of Angmar",buckland:"Mr. Grubb",ironhills:"Treebeard",osgiliath:"Khamul the Easterling",blue:"Gandalf",red:"Galadriel",green:"Gwaihir",yellow:"Cirdan",cyan:"Beorn",purple:"Sauron",black:"Treebeard",white:"Saruman"};var Xh=new Map;function te(i,e=.5,t=.05,n=null){let s=`${i}|${e}|${t}|${n?JSON.stringify(n):""}`;if(Xh.has(s))return Xh.get(s);let r={color:i,roughness:e,metalness:t,...n||{}},a=n&&n.emissiveOnly?new bt({color:i,transparent:!!n.transparent,opacity:n.opacity??1}):new pt(r);return Xh.set(s,a),a}var uv=new tn(1,1,1),dv=new Ei(1,12,9);function Z(i,e,t,n,s,r,a,o,l=0,c=0,u=0,h=!1){let d=new Fe(uv,o);return d.scale.set(e,t,n),d.position.set(s,r,a),(l||c||u)&&d.rotation.set(l,c,u),d.castShadow=h,i.add(d),d}function Ge(i,e,t,n,s,r,a=1,o=1,l=1,c=!1){let u=new Fe(dv,r);return u.scale.set(e*a,e*o,e*l),u.position.set(t,n,s),u.castShadow=c,i.add(u),u}function Ue(i,e,t,n,s,r,a,o,l=0,c=0,u=0,h=10){let d=new Fe(new oi(t,e,n,h),o);return d.position.set(s,r,a),(l||c||u)&&d.rotation.set(l,c,u),d.castShadow=!1,i.add(d),d}function Ve(i,e,t=1120295,n=null,s={}){Z(i,.22,.22,.17,.78,.54,0,e,0,0,.14,!1);let r=te(t,.25,.05),a=s.bigEyes?.14:.085;for(let o of[-1,1])Ge(i,a,.73,.64,o*.25,r,1,1,1,!1),s.bigEyes&&Ge(i,.055,.84,.64,o*.25,te(329744,.2,0),1,1,1,!1),n&&!s.noBrows&&Z(i,.12,.07,.24,.75,.76,o*.26,n,o*.08,0,0,!1);s.unibrow&&n&&Z(i,.14,.09,.68,.76,.76,0,n,0,0,0,!1)}function Cn(i,e,t=1){for(let n of[-1,1])Z(i,.34*t,.24*t,.15,.02,.58,n*.8,e,n*-.28,n*.26,.32,!1)}function Li(i,e){let t=te(15854296,.35,.05);for(let n of[-1,1])Z(i,.38,.28,.16,-.02,.6,n*.84,e,n*-.34,n*.24,.28,!1),Ue(i,.06,.015,.25,.8,.28,n*.25,t,n*.1,0,-.25,8)}function jt(i,e,t=1.9,n=!0){Ge(i,.84,-.08,.79,0,e,1.06,.93,1.03);for(let s of[-1,1])Z(i,.52,.62,.24,.22,.56,s*.65,e,s*-.1,s*.12,-.14),n&&Z(i,.3,1.15,.25,.16,-.18,s*.66,e,0,0,-.12);Z(i,.52,t,1.48,-.64,.35-t*.36,0,e,0,0,.2)}function Gn(i,e){Ge(i,.84,-.06,.78,0,e,1.04,.92,1.03);for(let t of[-1,1])Z(i,.52,.6,.26,.26,.56,t*.63,e,0,t*.14,-.16),Z(i,.6,.94,.3,-.08,.22,t*.72,e);Z(i,.52,1.06,1.44,-.54,.2,0,e,0,0,.16)}function ts(i,e){Z(i,.23,.14,.58,.76,.36,0,e,0,0,0,!1),Z(i,.64,.38,1.04,.45,.08,0,e),Z(i,.32,.34,.48,.71,.02,0,e)}function xn(i,e,t=null,n=!0,s=!1){let r=s?1.22:1;if(Z(i,.36,.25,1.02*r,.82,.34,0,e),Z(i,.62,.74,1.24*r,.64,-.06,0,e),Z(i,.54,.84,1.06*r,.75,-.64,0,e,0,0,-.12),n)for(let a of[-1,1])Z(i,.36,.78,.34,.82,-1.18,a*.34*r,e,a*.08,0,-.14),t&&Z(i,.4,.13,.38,.82,-.96,a*.34*r,t,a*.08,0,-.14,!1);else Z(i,.42,.82,.54*r,.84,-1.2,0,e,0,0,-.14),t&&Z(i,.46,.14,.58*r,.84,-.98,0,t,0,0,-.14,!1)}function Ur(i,e,t){Ge(i,.85,-.05,.78,0,e,1.05,.94,1.05);let n=[[.46,1.02,0,.3],[.4,.96,.35,.28],[.4,.96,-.35,.28],[.14,.78,.66,.3],[.14,.78,-.66,.3],[-.22,.56,.68,.31],[-.22,.56,-.68,.31],[-.58,.38,0,.35]];for(let[s,r,a,o]of n)Ge(i,o,s,r,a,e,1,1,1,!1);Cn(i,t,.78)}function Or(i,e,t,n,s=!1,r=1){let a=s?1.26:1;Ue(i,.89,.18,1.38*a,-.02,1.18*a,0,e),Z(i,.94,.22,1.64,.34,.86,0,n),Z(i,.18,.44,.18,.86,.66,0,n,0,0,0,!1),Z(i,.48,.54,1.58,-.56,.48,0,e,0,0,.26);for(let o of[-1,1])if(Z(i,.66,.68,.22,.42,.46,o*.75,e,0,o*-.14,0),r>0){let l=new Ze;l.position.set(.08,1.06,o*.86),l.rotation.set(o*-.26,o*-.22,.24),Z(l,.95*r,.72*r,.12,-.22*r,.22*r,0,t),Z(l,.78*r,.52*r,.1,-.52*r,.56*r,0,t,0,0,.22),Z(l,.54*r,.34*r,.09,-.78*r,.84*r,0,t,0,0,.36),i.add(l)}}function Pn(i,e,t=.92){let n=new Fe(new lo(.84,.065,8,24),e);return n.rotation.x=Math.PI/2,n.rotation.y=.08,n.position.set(-.02,t,0),i.add(n),n}function Fr(i,e){Ge(i,.94,-.06,.76,0,e,1.14,1.06,1.08),Ue(i,.52,.08,.86,-.72,.86,0,e,0,0,.92,12),Z(i,.52,.22,1.56,.48,1.08,0,e,0,0,-.22);for(let t of[-1,1])Z(i,.76,.95,.26,.18,.38,t*.78,e);Ue(i,1.38,.92,.62,-.08,-.06,0,e,0,0,0,16)}function Mf(i,e){if(e.model)return;let t=$h(e.player_id||e.name),n=i.getObjectByName("HeadPivot");if(!n||n.getObjectByName("CustomCharGroup"))return;let s=new Ze;s.name="CustomCharGroup",n.add(s);let r=i.getObjectByName("TorsoJersey")||i.getObjectByName("GoalieTorso"),a=null;r&&(a=new Ze,a.name="CustomTorsoProps",r.add(a));let o=te(15910566,.52,0),l=te(16175030,.46,0),c=te(15249550,.55,0),u=te(14409948,.5,0),h=te(5383707,.56,.04),d=te(7043176,.58,.02),f=te(10127462,.58,.02),m=te(12502206,.52,.04),y=te(14410991,.24,.72),_=te(2764856,.3,.68),p=te(1513758,.34,.65),x=te(14197544,.26,.72),b=te(10249244,.3,.64),g=te(16317180,.35,.12),S=te(1316381,.44,.04),w=te(2823947,.5,.03),A=te(5845781,.5,.03),L=te(8136720,.48,.04),v=te(12075796,.48,.04),M=te(15121986,.4,.05),P=te(15788232,.36,.06),U=te(14015459,.38,.08),N=te(8950171,.52,.03),D=I=>{let F=n.getObjectByName("Helmet"),$=n.getObjectByName("HelmetVisor");F&&(F.visible=!1),$&&($.visible=!1);let G=n.getObjectByName("Head");G&&I&&(G.material=I)};if(e.isGoalie)switch(t){case"beregrond":{Ue(s,.55,.14,.95,.05,1.48,0,y);for(let I of[-1,1])Z(s,.96,.78,.13,-.05,1.18,I*.92,g,I*-.25,I*-.18,.25),Z(s,.7,.52,.11,-.38,1.56,I*1.02,g,I*-.25,I*-.18,.38);Z(s,.48,.78,1.38,-.62,.1,0,w);return}case"mouthofsauron":{for(let I of["GoalieMaskCrown","GoalieMaskRidge","GoalieMaskBrow"]){let F=n.getObjectByName(I);F&&(F.visible=!1)}Ue(s,.96,.42,2.25,.04,1.52,0,p,0,0,-.06,12),Z(s,.72,.46,1.62,.56,.74,0,p);for(let I of[-1,0,1])Ue(s,.12,.02,.76,.06,2.75,I*.38,p,0,0,0,8);Z(s,.38,.46,.92,.84,.28,0,te(3810856,.6,0));for(let I of[-.3,-.15,0,.15,.3])Z(s,.14,.3,.09,1,.28,I,te(15261640,.35,0),0,0,0,!1);return}case"gothmog":{let I=te(14202032,.58,0),F=n.getObjectByName("GoalieMaskCrown");F&&(F.visible=!1),Ge(s,.94,-.04,.86,.06,I,1.12,1.02,1.08),Ge(s,.54,.46,.92,.46,I,1.1,.95,1.15),Ge(s,.42,-.28,1.18,-.34,I),Z(s,.36,.55,.96,-.64,.22,0,te(5392452,.7,0));return}case"shagrat":{for(let I of[-.45,0,.45])Ue(s,.14,.02,.58,.12,1.48,I,p,0,0,-.15,8);Ge(s,.2,.64,1.18,0,te(15680580,.2,.1,{emissive:14427686,emissiveIntensity:.5}),.4,.8,1.2,!1),Z(s,.54,1.28,1.56,-.66,-.05,0,S),Li(s,h);return}case"theodred":{Z(s,1.32,.34,.24,.06,1.46,0,x),Z(s,.46,1.25,.22,-.78,.95,0,te(16708551,.5,0),0,0,.32),Z(s,.52,1.38,1.52,-.64,-.12,0,M);return}case"hama":{Z(s,1.24,.3,.24,.08,1.44,0,b),Z(s,1.1,.28,.18,-.1,1.68,0,te(4153874,.55,0)),Z(s,.5,1.15,1.44,-.62,-.06,0,M);return}case"gamling":{Z(s,1.22,.28,.24,.08,1.42,0,b),Z(s,.52,1.22,1.52,-.64,-.08,0,te(10126434,.55,0));for(let I of[-1,1])Z(s,.34,.62,.26,.42,-.06,I*.64,te(10126434,.55,0));return}case"celeborn":{Pn(s,y,1.18),Cn(s,l,1.05),Z(s,.52,2.15,1.54,-.68,-.38,0,U,0,0,.18);for(let I of[-1,1])Z(s,.28,1.15,.24,.2,-.24,I*.72,U);return}case"fili":{Z(s,.56,1.25,1.58,-.64,.02,0,M);for(let I of[-1,1])Z(s,.26,1.05,.22,.76,-.42,I*.36,M,I*.1,0,-.15),Z(s,.3,.12,.26,.78,-.78,I*.38,x,0,0,0,!1);return}case"bifur":{let I=te(3027254,.62,0);Z(s,.62,1.18,1.66,-.62,.12,0,I),Z(s,.32,.52,.56,-.58,.68,0,U),xn(s,I,null,!1),Z(s,.78,.72,.12,.52,1.54,0,y,0,0,-.35),Z(s,.38,.22,.16,.3,1.26,0,_,0,0,-.35);return}case"bombur":{r&&Ge(a,1.36,.56,-.18,0,r.material,.92,.96,1.25),Z(s,.56,1.02,1.68,-.62,.04,0,v);for(let I of[-1,1])Z(s,.36,.86,.34,.62,-.36,I*.66,v);Z(s,.42,.38,1.56,.72,-.78,0,v);return}case"gloin":{for(let I of[-1,1])Z(s,.24,.16,.44,.76,1.02,I*.36,v);Z(s,.56,1.15,1.64,-.62,.02,0,v),xn(s,v,x,!0,!0);return}case"duriniv":{Z(s,.96,.38,1.62,.22,1.36,0,x);for(let I of[-.52,0,.52])Z(s,.26,.32,.24,.56,1.62,I,x);xn(s,L,x,!0,!1);return}case"dori":{Z(s,.54,1.12,1.56,-.62,.06,0,U);for(let I of[-1,0,1])Z(s,.28,.92,.22,.72,-.52,I*.32,U),Z(s,.32,.12,.26,.74,-.84,I*.32,te(8266446,.35,.3),0,0,0,!1);return}case"nori":{Ue(s,.34,.08,.95,.1,1.62,0,A,0,0,-.18,10);for(let I of[-1,1])Ue(s,.32,.08,.98,.04,.88,I*1.15,A,I*1.25,0,0,10);Ue(s,.28,.06,.88,.78,-.56,0,A,0,0,-2.9,10);return}default:return}switch(t){case"elendil":{D(o),Ve(s,o,1981023,w),Gn(s,w),ts(s,N),Or(s,y,g,x,!0,1.22);break}case"isildur":{D(o),Ve(s,o,1981023,S),Gn(s,S),ts(s,S),Or(s,_,y,y,!1,.85),a&&Ge(a,.16,.82,.72,0,x,1,1,.4,!1);break}case"anarion":{D(o),Ve(s,o,1976635,A),Gn(s,A),ts(s,A),Or(s,y,x,x,!1,.55),Ge(s,.26,.84,1.12,0,x,.35,1,1,!1);break}case"imrahil":{D(l),Ve(s,l,1920728,S),Gn(s,S),Or(s,y,g,te(1920728,.3,.5),!0,1.32);break}case"denethor":{D(u),Ve(s,u,1976635,N),Pn(s,y,.96),jt(s,N,1.35,!0),Z(s,.28,.26,.44,.7,.02,0,N);break}case"irolas":{D(o),Ve(s,o,3359061,M),Or(s,y,g,y,!0,.65);break}case"madril":{D(o),Ve(s,o,3359061,N),ts(s,te(7232585,.6,0)),Fr(s,te(2966056,.75,.02));break}case"mablung":{D(o),Ve(s,o,1976635,w),Z(s,.26,.28,.42,.72,.05,0,w),Fr(s,te(4141858,.75,.02));break}case"bard":{D(o),Ve(s,o,2042167,w),Gn(s,w),Z(s,.22,.12,.5,.77,.36,0,w,0,0,0,!1),Z(s,.26,.28,.34,.73,.03,0,w,0,0,0,!1),a&&(Ue(a,.24,.28,1.95,-.88,.25,.22,te(3875603,.7,0),.42,0,0),Ue(a,.05,.05,2.55,-.92,.52,.05,p,.42,0,0,8));break}case"theoden":{D(o),Ve(s,o,2450411,P),jt(s,P,1.55,!0),ts(s,P),Pn(s,x,.98),Z(s,.16,.28,.36,.8,1.06,0,x,0,0,0,!1);break}case"grimbold":{D(o),Ve(s,o,1976635,A),Gn(s,A),ts(s,A),Ge(s,.9,-.02,.86,0,_,1.08,1.02,1.04),Z(s,.96,.22,1.64,.35,.86,0,b),Z(s,.18,.44,.18,.88,.66,0,b,0,0,0,!1),Z(s,1.28,.22,.2,0,1.44,0,b);for(let I of[-1,1])Z(s,.66,.68,.2,.42,.44,I*.76,b);break}case"wormtongue":{let I=te(14343378,.56,0);D(I),Ve(s,I,1976635,null,{noBrows:!0}),Ge(s,.82,-.1,.76,0,S,1.04,.9,1);for(let F of[-1,1])Z(s,.42,1.25,.18,.18,.08,F*.68,S),Z(s,.48,1.32,.22,-.18,.02,F*.72,S);Z(s,.46,1.35,1.36,-.58,.05,0,S),a&&Ue(a,1.35,.95,.48,.05,1.08,0,te(1579035,.85,0),0,0,0,14);break}case"alfrid":{D(u),Ve(s,u,2042167,S,{unibrow:!0}),Ge(s,.86,-.06,.8,0,te(2565151,.8,0),1.06,.96,1.04);for(let I of[-1,1])Z(s,.46,.82,.2,.12,.26,I*.74,S);break}case"billferney":case"billferny":{D(c),Ve(s,c,1976635,w),Gn(s,w),Z(s,.58,.24,.96,.48,.06,0,te(3811356,.75,0));let I=te(4140574,.78,0);Ge(s,.88,.04,1.04,0,I,1.15,.42,1.08),Z(s,.62,.12,1.36,.68,.94,0,I,0,0,-.14);break}case"elrond":{D(l),Ve(s,l,1981066,w),Cn(s,l),jt(s,w,2.25,!0),Pn(s,y,.96),Z(s,.16,.22,.34,.8,.98,0,x,0,0,0,!1);break}case"thranduil":{D(l),Ve(s,l,3718648,w),Cn(s,l),jt(s,P,2.38,!0),Pn(s,b,.98);let I=te(14427686,.3,.1);for(let F of[-1,1])Ue(s,.07,.015,.72,.38,1.34,F*.52,x,F*.26,0,-.22,8),Ue(s,.06,.015,.64,-.12,1.32,F*.76,x,F*.36,0,.15,8),Ge(s,.09,.66,1.04,F*.36,I,1,1,1,!1);break}case"tauriel":{D(l),Ve(s,l,1409085,L),Cn(s,l),jt(s,te(10103824,.42,.05),2.35,!0);break}case"celebrimbor":{if(D(l),Ve(s,l,1920728,S),Cn(s,l),Ge(s,.88,-.14,.88,0,S,1.12,1.06,1.02),Z(s,.54,1.22,1.44,-.58,.24,0,S,0,0,.2),Pn(s,y,.95),a)for(let I of[-1,1])Ge(a,.58,.06,.88,I*1.36,y,1.1,.62,.95);break}case"rumil":{D(l),Ve(s,l,1981066,P),Cn(s,l),jt(s,P,2.15,!1),Ge(s,.89,-.04,.9,0,x,1.1,1.02,1.02),Z(s,1.36,.42,.16,-.08,1.54,0,x,0,0,.16);for(let I of[-1,1])Z(s,.72,.22,.48,.56,.84,I*.46,x,I*.22,I*-.25,-.18),Z(s,.64,.68,.18,.36,.46,I*.76,x);break}case"lindir":{D(l),Ve(s,l,1976635,w),Cn(s,l),jt(s,te(3546640,.42,.04),2.2,!0);break}case"thorin":case"thorinoakenshield":{D(c),Ve(s,c,2450411,S),jt(s,S,1.65,!0);for(let I of[-1,1])Z(s,.32,1.18,.12,.22,-.16,I*.72,U);ts(s,S),Pn(s,y,.98);for(let I of[-.52,-.26,0,.26,.52])Ue(s,.11,.02,.34,.68-Math.abs(I)*.35,1.16,I,y,0,0,0,6);break}case"dainii":case"dainironfoot":{D(c),Ve(s,c,1976635,v),Z(s,1.38,.58,.3,-.04,1.34,0,v),Z(s,.56,.96,1.24,.62,-.18,0,v);for(let I of[-1,1])Ue(s,.24,.07,1.28,.76,.22,I*.88,v,I*1.28,0,-.15,10),Z(s,.28,.28,.14,.76,.14,I*1.12,x);if(a)for(let I of[-1,1])Ge(a,.66,.08,.88,I*1.42,_,1.15,.72,1.05),Ue(a,.12,.02,.45,.08,1.36,I*1.56,b,I*.35,0,0,8);break}case"dwalin":{D(c),Ve(s,c,1976635,w);let I=te(1976635,.65,0);Z(s,.96,.06,.14,.04,1.36,0,I,0,0,0,!1);for(let F of[-1,1])Z(s,.76,.06,.12,.08,1.22,F*.42,I,F*.35,0,0,!1);if(xn(s,w,b,!1,!1),a)for(let F of[-1,1])Ue(a,.07,.07,2.25,-.88,.24,0,w,F*.58,0,0,8),Z(a,.14,.56,.62,-.94,.86,F*.62,y,F*.58,0,0);break}case"kili":{D(o),Ve(s,o,2693648,w),Gn(s,w),Z(s,.58,.26,.96,.48,.06,0,w);break}case"bofur":{D(c),Ve(s,c,1976635,w);let I=te(4861465,.72,0),F=te(14076853,.82,0);Ge(s,.89,-.02,.94,0,I,1.06,.88,1.05),Z(s,.36,.34,1.38,.62,1.02,0,F);for(let $ of[-1,1])Z(s,.52,.22,.76,.06,.72,$*1.08,I,$*.22,0,0),Z(s,.48,.14,.7,.06,.64,$*1.06,F,$*.22,0,0),Z(s,.24,.95,.2,.76,-.22,$*.36,w,$*.1,0,-.14);break}case"oin":{D(c),Ve(s,c,1976635,N),Gn(s,N),xn(s,N,b,!0,!1),Ue(s,.32,.07,.92,.28,.68,1.18,x,-1.25,0,-.35,14);break}case"ori":{D(o),Ve(s,o,1976635,L),Ge(s,.88,.02,.9,0,L,1.08,.82,1.06),Z(s,.36,.28,1.28,.64,.9,0,L);let I=te(7019823,.85,0);Ue(s,1.08,.92,.58,.14,-.08,0,I,0,0,0,16),Z(s,.28,.95,.42,.78,-.58,.26,I,0,0,-.15);break}case"bilbo":{if(D(o),Ve(s,o,2450411,v),Ur(s,te(10115108,.52,0),o),a){Z(a,.24,.46,.68,.78,.78,0,te(8330525,.7,0),0,0,0,!1);for(let I of[.35,0,-.35])Ge(a,.1,.82,I,0,x,.5,1,1,!1)}break}case"rosie":case"rosiecotton":{D(o),Ve(s,o,1920728,M),Ur(s,M,o),jt(s,M,1.35,!0);let I=te(16007006,.45,.05);Z(s,.28,.24,1.36,.18,1.18,0,I),Ge(s,.24,.24,1.28,.58,I,1,.7,1.3,!1);break}case"smeagol":{let I=te(13358542,.52,0);D(I),Ve(s,I,6333946,null,{bigEyes:!0,noBrows:!0}),Cn(s,I,.95);let F=te(4674921,.6,0);for(let $ of[-.36,-.12,.12,.36])Z(s,.96,.05,.04,-.1,1.24,$,F,0,0,.22,!1);break}case"deagol":{D(o),Ve(s,o,1976635,A),Ur(s,A,o);let I=te(13939818,.78,0);Ue(s,1.48,.72,.48,-.02,1.18,0,I,0,0,0,18),Ge(s,.74,-.02,1.38,0,I,1,.55,1);break}case"bolg":{if(D(m),Z(s,.26,.24,.24,.8,.54,0,m,0,0,0,!1),Ge(s,.1,.76,.65,.26,te(16317180,.2,0),1,1,1,!1),Ge(s,.1,.76,.65,-.26,te(16436245,.2,0),1,1,1,!1),Li(s,m),Z(s,.98,.18,.46,.14,1.28,0,_),Z(s,.22,.48,1.28,.58,.96,0,_),a)for(let I of[-1,1])Ge(a,.62,.06,.88,I*1.38,_,1.1,.65,1),Ue(a,.11,.02,.52,.06,1.38,I*1.48,_,I*.28,0,0,8);break}case"lurtz":{D(h),Li(s,h);let I=te(16317180,.45,0,{emissive:14870768,emissiveIntensity:.36});Z(s,.12,.36,.48,.78,.56,.04,I,0,0,0,!1),Z(s,.22,.22,.17,.8,.54,0,I,0,0,.14,!1);let F=[[-.17,.34,-.1],[-.03,.42,-.03],[.11,.38,.05],[.25,.3,.13]];for(let[G,ae,ce]of F)Z(s,.12,ae,.075,.72,.78+ae*.42,G+.04,I,ce,0,.28,!1);Z(s,.12,.085,.3,.75,.5,-.28,I,-.42,.32,0,!1),Z(s,.1,.22,.06,.74,.3,-.05,I,0,0,-.18,!1),Z(s,.1,.18,.055,.74,.32,.12,I,0,0,-.18,!1);let $=te(16436245,.18,0,{emissive:15381256,emissiveIntensity:.3});for(let G of[-1,1])Ge(s,.095,.81,.65,G*.25,$,1,1,1,!1),Ge(s,.048,.89,.65,G*.25,te(593174,.2,0),1,1,1,!1);Ge(s,.84,-.32,.78,0,S,.96,.96,1.04);for(let G of[-1,1])Z(s,.46,.95,.24,-.22,.28,G*.72,S);Z(s,.6,2.05,1.52,-.72,-.2,0,S,0,0,.22);break}case"ugluk":{D(h),Ve(s,h,16436245,S),Li(s,h),Z(s,1.62,.86,1.62,.02,.98,0,_),Z(s,1.72,.58,.14,.08,1.62,0,_);for(let I of[-1,1])Z(s,.72,.76,.2,.44,.46,I*.76,_);Z(s,.54,1.56,1.46,-.68,-.14,0,U);break}case"gorbag":{D(d),Ve(s,d,16707722,S),Li(s,d),Ge(s,.88,-.04,.92,0,p,1.08,.85,1.05);for(let I of[-.46,0,.46])Ue(s,.12,.02,.48,.16,1.48,I,p,0,0,-.15,6);break}case"grishnakh":{let I=te(7232830,.62,0);D(I),Ve(s,I,16638023,S),Z(s,.36,.28,.18,.88,.5,0,I,0,0,-.28,!1),Li(s,I);for(let F of[-1,1])Z(s,.52,.96,.2,-.16,.22,F*.76,S);break}case"torchorc":{let I=te(11051678,.65,0);if(D(I),Ve(s,I,16707722,null,{noBrows:!0}),Li(s,I),Ue(s,.94,.52,1.05,.02,1.12,0,_,0,0,0,14),Z(s,.2,.46,.22,.88,.68,0,_,0,0,0,!1),a){let F=new Ze;F.position.set(-.56,.85,1.12),F.rotation.set(.18,0,-.22),Ue(F,.1,.24,1.85,0,.85,0,te(4139544,.75,0),0,0,0,10),Ue(F,.28,.34,.32,0,1.82,0,p,0,0,0,10);let $=te(16347926,.2,0,{emissiveOnly:!0,transparent:!0,opacity:.92}),G=te(16707722,.1,0,{emissiveOnly:!0});Ue(F,.44,.04,1.25,0,2.48,0,$,0,0,.08,10),Ue(F,.26,.03,.86,.04,2.34,0,G,0,0,-.06,8),a.add(F)}break}case"snaga":{D(f),Ve(s,f,16436245,S),Li(s,f),Fr(s,te(3877406,.78,.05));break}default:break}}function fv(i){let e=document.createElement("canvas");e.width=512,e.height=128;let t=e.getContext("2d"),n=new ai(e);n.colorSpace=Tt,n.anisotropy=Math.min(4,i||4);let s=new Rn(16.5,4.1),r=new bt({map:n,transparent:!0,toneMapped:!1,side:Rt}),a=new Fe(s,r);return{canvas:e,ctx:t,texture:n,mesh:a,lastKey:""}}function pv(i,e,t,n){let s=`${e}|${t}|${n}`;if(i.lastKey===s)return;i.lastKey=s;let{canvas:r,ctx:a,texture:o}=i;a.clearRect(0,0,r.width,r.height),a.fillStyle="rgba(9, 17, 31, 0.88)",a.strokeStyle=n||"#fbbf24",a.lineWidth=6,a.beginPath(),a.roundRect(8,8,r.width-16,r.height-16,18),a.fill(),a.stroke(),a.fillStyle="#94a3b8",a.font='700 24px system-ui, -apple-system, "Segoe UI", sans-serif',a.textAlign="center",a.fillText(`${String(t||"").toUpperCase()} BENCH`,r.width/2,44),a.fillStyle="#f8fafc",a.font='900 34px system-ui, -apple-system, "Segoe UI", sans-serif',a.fillText(`COACH: ${String(e||"HEAD COACH").toUpperCase()}`,r.width/2,92),o.needsUpdate=!0}function mv(i,e=3900150){let t=$h(i),n=new Ze,s=new Ze;s.name="CoachBody",n.add(s);let r=new Ze;r.name="CoachHead",s.add(r);let a=new Ze;a.name="CoachArmL",s.add(a);let o=new Ze;o.name="CoachArmR",s.add(o);let l=te(15910566,.52,0),c=te(15249550,.55,0),u=te(14410991,.25,.72),h=te(14197544,.25,.72),d=te(1316380,.32,.68),f=te(329224,.9,0),m=te(4861462,.72,.02),y=({scale:x=1,width:b=1,robeHex:g=e,cloakHex:S=null,skinMat:w=l})=>{n.scale.set(x,x,x*b);let A=te(g,.68,.04);Ue(s,1.32,.96,2.85,0,1.42,0,A,0,0,0,16),Z(s,1.46,2.35,2.35,.08,3.65,0,A),S!==null&&Z(s,.42,3.85,2.52,-.68,2.85,0,te(S,.74,.03),0,0,.08),r.position.set(.16,4.92,0),w&&Ge(r,.8,0,.58,0,w,1.02,1.06,.96),a.position.set(.12,4.45,-1.36),o.position.set(.12,4.45,1.36),Ue(a,.38,.34,1.65,.28,-.62,-.15,A,0,0,-.35,12),Ue(o,.38,.34,1.65,.28,-.62,.15,A,0,0,-.35,12)},_=x=>{let b=te(x,.72,.02);Ue(r,1.78,.92,.18,-.02,1.16,0,b,0,0,-.06,20),Ue(r,.88,.06,2.15,-.14,2.24,0,b,0,0,.18,16)},p=(x,b=null)=>{Ue(o,.11,.13,5.4,.58,-.45,.25,x,0,0,-.08,10),b!==null&&Ge(o,.28,.78,2.28,.25,te(b,.15,.1,{emissiveOnly:!0}),1,1.3,1,!1)};if(t.includes("gandalf")){y({scale:1.06,robeHex:6583435,cloakHex:4674921});let x=te(13358561,.55,0);return Ve(r,l,1976635,x),jt(r,x,1.75,!0),xn(r,x,null,!1,!1),_(5398641),p(m,14742270),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("saruman")){y({scale:1.07,robeHex:15857145,cloakHex:14870768});let x=te(16317180,.42,.04);return Ve(r,l,1120295,te(3359061,.5,0)),jt(r,x,2.05,!0),xn(r,x,null,!1,!1),p(d,16317180),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("radagast")){y({scale:1.02,robeHex:6044193,cloakHex:4139031,skinMat:c});let x=te(9075048,.65,0);Ve(r,c,1976635,x),xn(r,x,null,!0,!0);let b=te(4860950,.78,0);Ue(r,1.32,.82,.22,0,1.12,0,b,0,0,0,16),Ue(r,.84,.14,1.65,-.18,1.96,.12,b,.18,0,.26,14);for(let g of[-1,1])Z(r,.44,.78,.18,.08,.68,g*.84,b);return p(m,8843180),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("alatar")||t.includes("pallando")){let x=t.includes("alatar"),b=x?1920728:1013358,g=x?1982639:1138265;y({scale:1.05,robeHex:b,cloakHex:g});let S=te(x?14412542:9741240,.5,0);return Ve(r,l,1976635,S),jt(r,S,1.7,!1),xn(r,S,h,!x,!1),_(g),p(m,3718648),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("galadriel")){let x=te(16308932,.44,0);y({scale:1.04,width:.84,robeHex:16317180,cloakHex:14742270,skinMat:x});let b=te(16178298,.36,.08);return Ve(r,x,2450411,b),Cn(r,x),jt(r,b,2.45,!0),Pn(r,u,.98),Ge(o,.24,.62,-1.18,.18,te(14742270,.1,0,{emissiveOnly:!0}),.8,1.3,.8,!1),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("cirdan")){let x=te(16043958,.46,0);y({scale:1.08,width:.92,robeHex:4674921,cloakHex:3359061,skinMat:x});let b=te(14870768,.36,.08);return Ve(r,x,3718648,b),Cn(r,x),Pn(r,u,.96),jt(r,b,2.15,!0),xn(r,b,u,!1,!1),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("gwaihir")){n.scale.set(1.18,1.18,1.18);let x=te(4861462,.68,.04),b=te(9592868,.56,.06),g=te(16096779,.3,.25);Ue(s,1.48,1.12,3.65,-.12,2.15,0,x,0,0,-.12,16),Ge(s,1.24,.28,3.05,0,b,.95,1.35,1.05);for(let S of[-1,1])Z(s,.72,.26,.52,.55,.22,S*.68,g);r.position.set(.32,4.65,0),Ge(r,.88,0,.56,0,b,1.18,1.02,.98),Ue(r,.38,.04,1.05,1.16,.42,0,g,0,0,-1.32,12);for(let S of[-1,1])Ge(r,.13,.68,.68,S*.44,te(16498468,.15,0),1,1,1,!1),Z(r,.78,.22,.18,-.45,.98,S*.35,x,0,0,.35);return a.position.set(-.08,3.85,-1.25),o.position.set(-.08,3.85,1.25),Z(a,1.45,2.85,.32,-.25,-.25,-.42,x,-.28,.18,.12),Z(o,1.45,2.85,.32,-.25,-.25,.42,x,.28,-.18,.12),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("treebeard")){n.scale.set(1.26,1.32,1.24);let x=te(4863269,.88,0),b=te(4153874,.8,0),g=te(5078031,.72,0);Ue(s,1.35,1.18,4.45,0,2.22,0,x,0,0,0,12),r.position.set(.14,4.55,0),Ue(r,.96,1.06,2.05,0,.92,0,x,0,0,0,10);for(let S of[-1,1])Ge(r,.16,.88,.96,S*.34,te(16096779,.2,0,{emissiveOnly:!0}),1,1,1,!1),Ue(r,.14,.05,1.65,-.12,2.45,S*.68,x,S*.45,0,.15,8),Ge(r,.72,-.16,3.12,S*1.05,g,1.1,.85,1.15);return Ge(r,.78,-.22,3.35,0,b,1.1,.85,1.2),xn(r,b,null,!0,!0),a.position.set(.05,4.15,-1.35),o.position.set(.05,4.15,1.35),Ue(a,.26,.34,2.15,.22,-.85,-.18,x,0,0,-.25,8),Ue(o,.26,.34,2.15,.22,-.85,.18,x,0,0,-.25,8),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("beorn")){let x=te(2496268,.68,0);return y({scale:1.22,width:1.22,robeHex:6045736,cloakHex:2496268,skinMat:c}),Ve(r,c,1976635,x),Z(r,1.18,.96,1.68,-.18,1.18,0,x,0,0,.24),Z(r,.68,1.65,1.72,-.66,.18,0,x),xn(r,x,null,!1,!0),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("sauron")&&!t.includes("mouth")){y({scale:1.24,width:1.1,robeHex:1579552,cloakHex:592397,skinMat:null});for(let x of[-1,1])Ge(s,.72,.08,4.65,x*1.48,d,1.1,.68,1.05),Ue(s,.12,.02,.62,.08,5.18,x*1.65,d,x*.35,0,0,6);Ue(r,.88,.68,1.55,0,.82,0,d,0,0,0,10),Z(r,.18,.14,.92,.82,.78,0,te(16347926,.1,0,{emissiveOnly:!0}),0,0,0,!1);for(let x of[-.62,-.36,-.12,.12,.36,.62]){let b=1.35-Math.abs(x)*.55;Ue(r,.11,.015,b,.28-Math.abs(x)*.3,1.55+b*.42,x,d,0,0,0,6)}return Ue(o,.11,.13,3.8,.58,.15,.25,d,0,0,-.12,8),Ge(o,.52,.76,2.08,.25,d,.9,1.3,.9),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("witchking")){y({scale:1.14,robeHex:987415,cloakHex:460812,skinMat:f}),Fr(r,te(724242,.88,0)),Z(r,.98,.28,1.62,.36,.96,0,u),Z(r,.22,.72,.24,.92,.62,0,u);for(let x of[-.58,-.28,0,.28,.58])Ue(r,.11,.015,x===0?1.45:1.05,.42-Math.abs(x)*.35,1.52,x,u,0,0,0,6);return{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("khamul")){y({scale:1.1,robeHex:8330525,cloakHex:592656,skinMat:f}),Fr(r,te(1119002,.85,0)),Z(r,.96,.28,1.68,.36,.94,0,h);for(let x of[-1,1])Ue(r,.16,.02,1.15,.22,1.38,x*.92,h,x*.52,0,-.18,8),Ge(s,.64,.08,4.55,x*1.42,h,1.1,.58,1);return{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("kingofthedead")){let x=te(3462041,.3,0,{transparent:!0,opacity:.74,emissive:1096065,emissiveIntensity:.55}),b=te(11006928,.25,0,{emissive:3462041,emissiveIntensity:.65});n.scale.set(1.08,1.08,1.02),Ue(s,1.36,.96,2.9,0,1.45,0,x,0,0,0,16),Z(s,1.44,2.35,2.32,.08,3.65,0,x),r.position.set(.16,4.92,0),Ge(r,.78,0,.58,0,b,1,1.08,.92);for(let g of[-1,1])Ge(r,.14,.72,.66,g*.26,te(15531509,.1,0,{emissiveOnly:!0}),1,1,1,!1);return jt(r,b,1.65,!1),Pn(r,te(7268279,.3,.5),1.02),a.position.set(.12,4.45,-1.36),o.position.set(.12,4.45,1.36),Ue(a,.36,.32,1.6,.28,-.62,-.15,x,0,0,-.35,12),Ue(o,.36,.32,1.6,.28,-.62,.15,x,0,0,-.35,12),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("whitfoot")){y({scale:.74,width:1.32,robeHex:1981023,cloakHex:8330525,skinMat:l});let x=te(15857145,.5,0);Ve(r,l,1976635,x);for(let g of[-1,1])Ge(r,.36,.38,.28,g*.68,x);let b=te(1976635,.55,.1);return Ue(r,1.22,1.22,.14,0,1.12,0,b,0,0,0,18),Ue(r,.78,.84,1.18,0,1.72,0,b,0,0,0,18),Pn(s,h,4.55),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("gaffer")||t.includes("gamgee")){y({scale:.72,width:1.12,robeHex:7886130,cloakHex:5073724,skinMat:c});let x=te(10265519,.58,0);Ve(r,c,1976635,x),Ur(r,x,c);let b=te(14268779,.78,0);return Ue(r,1.56,.82,.18,0,1.14,0,b,0,0,0,18),Ue(r,.82,.72,.62,0,1.48,0,b,0,0,0,18),{root:n,body:s,headPiv:r,armL:a,armR:o}}if(t.includes("grubb")){y({scale:.73,width:1.08,robeHex:4141604,cloakHex:2564122,skinMat:l});let x=te(7035725,.55,0);Ve(r,l,1976635,x),Ur(r,x,l);for(let b of[-1,1])Z(r,.08,.24,.28,.82,.64,b*.26,h,0,0,0,!1);return{root:n,body:s,headPiv:r,armL:a,armR:o}}return y({scale:1,robeHex:e,cloakHex:1976635}),Ve(r,l,1976635,te(4674921,.5,0)),Gn(r,te(3359061,.5,0)),{root:n,body:s,headPiv:r,armL:a,armR:o}}function Sf(i,e=4){let t=new Ze;t.name="FarSideCoachesBenches",i.add(t);let n=te(1450294,.8,.12),s=te(7029795,.65,.05),r=te(3359061,.45,.55),a={};for(let[c,u]of[["left",76],["right",124]]){let h=new Ze;h.position.set(u,0,-5),t.add(h),Z(h,22,2.2,6.2,0,1.1,0,n),Z(h,16.5,1.15,1.8,0,2.75,-.9,s),Z(h,22,3.4,.35,0,3.8,-2.95,r);for(let m of[-10.8,10.8])Z(h,.35,3.4,6.2,m,3.8,0,r);let d=fv(e);d.mesh.name="CoachBanner",d.mesh.position.set(0,14.2,-3.2),h.add(d.mesh);let f=new Ze;f.name="CoachFigureMount",f.position.set(0,2.2,.25),f.rotation.y=-Math.PI/2,h.add(f),a[c]={group:h,benchX:u,banner:d,figureMount:f,rig:null,sig:"",animClock:c==="left"?0:1.7}}At(t,new Set(["CoachFigureMount"]),new Set(["CoachBanner"]));let o=new Set(["CoachHead","CoachArmL","CoachArmR"]);function l(c,u){if(!(!c||!c.matchup))for(let h of["left","right"]){let d=a[h],f=c.matchup[h]||(h==="left"?"blue":"red"),m=rt[f]||rt.blue,y=c.teamNames&&c.teamNames[h]||m.label||f,_=c.teamCoaches&&c.teamCoaches[h]||hv[f]||"Head Coach";pv(d.banner,_,y,m.dotHex||m.hex);let p=`${$h(_)}|${m.skater}`;if(d.sig!==p&&(d.sig=p,d.figureMount.clear(),d.rig=mv(_,m.skater),At(d.rig.body,o),At(d.rig.headPiv),At(d.rig.armL),At(d.rig.armR),d.figureMount.add(d.rig.root)),d.rig){d.animClock+=u;let x=d.animClock,b=c.puck?c.puck.x:100,g=j((b-d.benchX)/75,-.62,.62);d.rig.headPiv.rotation.y=-g,c.phase==="goal"&&c.statusTeam===h?(d.rig.body.position.y=Math.abs(Math.sin(x*9.5))*.65,d.rig.armL.rotation.z=2.15+Math.sin(x*12)*.25,d.rig.armR.rotation.z=2.15-Math.sin(x*12)*.25):(d.rig.body.position.y=Math.sin(x*2.1)*.08,d.rig.armL.rotation.z=Math.sin(x*1.8)*.08,d.rig.armR.rotation.z=-Math.sin(x*1.8)*.08)}}}return{update:l,benchRoot:t}}var Io={},wf=(()=>{let i=new Rn(1,1);return i.rotateX(-Math.PI/2),i})();function gv(){let i=document.createElement("canvas");i.width=128,i.height=128;let e=i.getContext("2d"),t=e.createRadialGradient(64,64,4,64,64,62);t.addColorStop(0,"rgba(15, 23, 42, 0.36)"),t.addColorStop(.38,"rgba(15, 23, 42, 0.24)"),t.addColorStop(.72,"rgba(15, 23, 42, 0.08)"),t.addColorStop(1,"rgba(15, 23, 42, 0.00)"),e.fillStyle=t,e.fillRect(0,0,128,128);let n=new ai(i);return n.colorSpace=Tt,n}function Tf(i,e,t,n=512,s=160){let r=document.createElement("canvas");r.width=n,r.height=s;let a=r.getContext("2d"),o=new ai(r);o.colorSpace=Tt,o.anisotropy=i;let l=new Rn(e,t),c=new bt({map:o,transparent:!0,depthTest:!0,depthWrite:!1,toneMapped:!1}),u=new Fe(l,c);return u.rotation.x=-Math.PI/2,u.renderOrder=1,{canvas:r,ctx:a,texture:o,mesh:u,lastKey:""}}function kr(i){if(typeof Io<"u"&&Io.url&&/^https?:|^file:/i.test(Io.url))try{return new URL(i,Io.url).href}catch{}return i}var Po={skater:kr("./models/skater.glb"),goalie:kr("./models/goalie.glb"),goalNet:kr("./models/goal_net.glb"),puck:kr("./models/puck.glb")},vn=rt;function ui(i=0){let e=H.W-i*2,t=H.H-i*2,n=Math.max(1,H.CORNER_R-i),s=i,r=i,a=new zs;return a.moveTo(s+n,r),a.lineTo(s+e-n,r),a.absarc(s+e-n,r+n,n,-Math.PI/2,0,!1),a.lineTo(s+e,r+t-n),a.absarc(s+e-n,r+t-n,n,0,Math.PI/2,!1),a.lineTo(s+n,r+t),a.absarc(s+n,r+t-n,n,Math.PI/2,Math.PI,!1),a.lineTo(s,r+n),a.absarc(s+n,r+n,n,Math.PI,Math.PI*1.5,!1),a.closePath(),a}function Rf(i,e=null,t=null){let n=i.width,s=i.height,r=i.getContext("2d"),a=n/H.W,o=s/H.H;r.save(),r.clearRect(0,0,n,s),r.scale(a,o);let l=r.createLinearGradient(0,0,H.W,H.H);l.addColorStop(0,"#eef6fd"),l.addColorStop(.5,"#f5faff"),l.addColorStop(1,"#e8f2fc"),r.fillStyle=l,r.fillRect(0,0,H.W,H.H),r.strokeStyle="rgba(255, 255, 255, 0.55)",r.lineWidth=.14;for(let u=0;u<160;u++){let h=u*37.3%H.W,d=u*23.7%H.H,f=u*1.9%Math.PI-Math.PI/2;r.beginPath(),r.moveTo(h-Math.cos(f)*7,d-Math.sin(f)*7),r.lineTo(h+Math.cos(f)*7,d+Math.sin(f)*7),r.stroke()}r.strokeStyle="rgba(220, 38, 38, 0.70)",r.lineWidth=.65,r.beginPath(),r.moveTo(H.GOAL_LEFT_X,0),r.lineTo(H.GOAL_LEFT_X,H.H),r.moveTo(H.GOAL_RIGHT_X,0),r.lineTo(H.GOAL_RIGHT_X,H.H),r.stroke(),r.strokeStyle="rgba(37, 99, 235, 0.68)",r.lineWidth=1.45,r.beginPath(),r.moveTo(72,0),r.lineTo(72,H.H),r.moveTo(128,0),r.lineTo(128,H.H),r.stroke(),r.fillStyle=t&&t.lineRgba?t.lineRgba.replace(/0\.\d+\)/,"0.07)"):"rgba(37, 99, 235, 0.08)",r.beginPath(),r.arc(100,50,15,0,Math.PI*2),r.fill();let c=!!(e&&e.complete&&e.naturalWidth>0);if(c){r.save(),r.beginPath(),r.arc(100,50,14.2,0,Math.PI*2),r.clip(),r.globalAlpha=.82;let u=23.2;r.drawImage(e,100-u/2,50-u/2,u,u),r.globalAlpha=1,r.fillStyle="rgba(242, 248, 255, 0.14)",r.fillRect(85,35,30,30),r.restore()}r.strokeStyle="rgba(220, 38, 38, 0.78)",r.lineWidth=1.35,r.beginPath(),c?(r.moveTo(100,0),r.lineTo(100,35.2),r.moveTo(100,64.8),r.lineTo(100,H.H),r.stroke(),r.save(),r.strokeStyle="rgba(220, 38, 38, 0.25)",r.beginPath(),r.moveTo(100,35.2),r.lineTo(100,64.8),r.stroke(),r.restore()):(r.moveTo(100,0),r.lineTo(100,H.H),r.stroke()),r.strokeStyle="rgba(255, 255, 255, 0.78)",r.lineWidth=.55,r.setLineDash([2.2,2.6]),r.beginPath(),r.moveTo(100,0),r.lineTo(100,c?35.2:H.H),c&&(r.moveTo(100,64.8),r.lineTo(100,H.H)),r.stroke(),r.setLineDash([]),r.strokeStyle=t&&t.hex&&t.hex!=="#f1f5f9"?t.hex:"rgba(37, 99, 235, 0.68)",r.save(),r.globalAlpha=.68,r.lineWidth=.78,r.beginPath(),r.arc(100,50,15,0,Math.PI*2),r.stroke(),r.restore(),r.fillStyle="rgba(255, 255, 255, 0.92)",r.beginPath(),r.arc(100,50,1.55,0,Math.PI*2),r.fill(),r.fillStyle="rgba(37, 99, 235, 0.92)",r.beginPath(),r.arc(100,50,1.15,0,Math.PI*2),r.fill();for(let[u,h]of[[38,28],[38,72],[162,28],[162,72]]){r.strokeStyle="rgba(220, 38, 38, 0.50)",r.lineWidth=.65,r.beginPath(),r.arc(u,h,13,0,Math.PI*2),r.stroke();for(let d of[-2.4,2.4])r.beginPath(),r.moveTo(u+d,h-13.1),r.lineTo(u+d,h-15),r.moveTo(u+d,h+13.1),r.lineTo(u+d,h+15),r.stroke();r.fillStyle="rgba(220, 38, 38, 0.78)",r.beginPath(),r.arc(u,h,1,0,Math.PI*2),r.fill()}for(let[u,h]of[[78,28],[78,72],[122,28],[122,72]])r.fillStyle="rgba(220, 38, 38, 0.72)",r.beginPath(),r.arc(u,h,.9,0,Math.PI*2),r.fill();r.fillStyle="rgba(59, 130, 246, 0.34)",r.strokeStyle="rgba(220, 38, 38, 0.75)",r.lineWidth=.55,r.beginPath(),r.arc(H.GOAL_LEFT_X,50,6.8,-Math.PI/2,Math.PI/2),r.closePath(),r.fill(),r.stroke(),r.beginPath(),r.arc(H.GOAL_RIGHT_X,50,6.8,Math.PI/2,-Math.PI/2),r.closePath(),r.fill(),r.stroke(),r.restore()}function _v(i=8){let e=document.createElement("canvas");e.width=2048,e.height=1024,Rf(e,null,null);let t=new ai(e);return t.colorSpace=Tt,t.anisotropy=i,t.needsUpdate=!0,{canvas:e,texture:t}}function Ef(i,e,t,n=128){let r=ui(-i).getSpacedPoints(n),a=[],o=[],l=[],c=[];for(let h=0;h<r.length;h++){let d=r[h],f=r[(h-1+r.length)%r.length],m=r[(h+1)%r.length],y=m.x-f.x,_=m.y-f.y,p=Math.hypot(y,_)||1,x=_/p,b=-y/p,g=100-d.x,S=50-d.y;x*g+b*S<0&&(x=-x,b=-b);let w=h/(r.length-1);a.push(d.x,e,d.y),o.push(x,0,b),l.push(w,0),a.push(d.x,t,d.y),o.push(x,0,b),l.push(w,1)}for(let h=0;h<r.length-1;h++){let d=h*2,f=d+1,m=d+2,y=d+3;c.push(d,f,m,f,y,m)}let u=new Mt;return u.setAttribute("position",new st(a,3)),u.setAttribute("normal",new st(o,3)),u.setAttribute("uv",new st(l,2)),u.setIndex(c),u}function yv(){let i=new Ze,e=ui(-1.35),t=ui(0);e.holes.push(t);let n=new Vs(e,{depth:3.85,bevelEnabled:!0,bevelThickness:.12,bevelSize:.1,bevelSegments:2,curveSegments:32});n.rotateX(Math.PI/2),n.translate(0,3.85,0);let s=new pt({color:16317180,roughness:.42,metalness:.05}),r=new Fe(n,s);r.castShadow=!0,r.receiveShadow=!0,i.add(r);let a=Ef(-.06,.02,.62,140),o=new pt({color:16436245,roughness:.45,side:Rt});i.add(new Fe(a,o));let l=ui(-1.42),c=ui(.05);l.holes.push(c);let u=new Vs(l,{depth:.24,bevelEnabled:!1,curveSegments:32});u.rotateX(Math.PI/2),u.translate(0,4.02,0);let h=new pt({color:1920728,roughness:.35,metalness:.12});i.add(new Fe(u,h));let d=Ef(.62,4.02,9.1,140),f=new pt({color:13428479,transparent:!0,opacity:.18,roughness:.08,metalness:.12,depthWrite:!1,side:Rt});i.add(new Fe(d,f));let m=new Ze,y=ui(-.62).getSpacedPoints(36),_=new tn(.24,5.1,.24),p=new pt({color:9741240,metalness:.72,roughness:.28});for(let x=0;x<y.length-1;x++){let b=y[x],g=new Fe(_,p);g.position.set(b.x,6.55,b.y),m.add(g)}return At(m),i.add(m),i}function xv(i){let e=new Ze;e.name=i?"GoalieRoot":"SkaterRoot";let t=new Ze;t.name="HipPivot",t.position.set(0,i?2.75:3.15,0),e.add(t);let n=new pt({name:"JerseyPrimary",color:2450411,roughness:.55}),s=new pt({name:"HelmetPrimary",color:1982639,roughness:.3}),r=new pt({name:"PantsDark",color:1976635,roughness:.65}),a=new pt({name:"Skin",color:15581343,roughness:.55}),o=new Fe(new tn(i?1.8:1.5,2.3,i?3:2.4),n);o.name=i?"GoalieTorso":"TorsoJersey",o.position.set(.1,1.4,0),o.castShadow=!0,t.add(o);let l=new Ze;l.name="HeadPivot",l.position.set(.2,2.8,0);let c=new Fe(new Ei(.8,16,12),a);c.position.set(0,.55,0);let u=new Fe(new Ei(.88,16,12),s);if(u.position.set(-.04,.72,0),l.add(c,u),t.add(l),i){let h=new tn(.85,1.25,1.05),d=new tn(.8,1.65,1.12);for(let[f,m]of[["Left",-.95],["Right",.95]]){let y=new Ze;y.name=`Pad${f}Pivot`,y.position.set(.08,-.04,m);let _=new Fe(h,r);_.position.set(0,-.62,0),_.castShadow=!0,y.add(_);let p=new Ze;p.name=`Knee${f}Pivot`,p.position.set(0,-1.26,0);let x=new Fe(d,new pt({color:16317180,roughness:.4}));x.position.set(.25,-.72,0),x.castShadow=!0,p.add(x),y.add(p),t.add(y)}}else{let h=new tn(.85,2.5,.75);for(let[d,f]of[["Left",-.7],["Right",.7]]){let m=new Ze;m.name=`Leg${d}Pivot`,m.position.set(0,-.15,f);let y=new Fe(h,r);y.position.set(0,-1.35,0),y.castShadow=!0,m.add(y),t.add(m)}}return e}function vv(){let i=new Ze,e=new pt({color:14427686,metalness:.4,roughness:.3}),t=new pt({color:16317180,transparent:!0,opacity:.32,side:Rt}),n=new oi(.35,.35,5.4,14),s=new Fe(n,e);s.position.set(0,2.7,-6.8);let r=new Fe(n,e);r.position.set(0,2.7,6.8);let a=new Fe(new oi(.35,.35,13.8,14),e);a.rotation.x=Math.PI/2,a.position.set(0,5.4,0);let o=new Fe(new tn(4.6,5.2,13.4),t);return o.position.set(-2.4,2.6,0),i.add(s,r,a,o),At(i),i}var bv=/eye|brow|nose|cagebar|badge|visor|dangler|blade|ring/i;function Af(i,e=!1){let t=i.build||{},n=i.teamId||i.team||"blue",s=vn[n]||vn.blue;return`${i.player_id||i.name||""}|${i.model||""}|${e?1:0}|${n}|${s.hex}|${s.logoUrl||""}|${i.isGoalie?1:0}|${i.isCaptain?1:0}|${t.heightFt||6}|${t.widthScale||1}|${t.reachScale||1}`}function Mv(i,e,t=null){let n=e.teamId||e.team||"blue",s=vn[n]||vn.blue,r=s.skater,a=new Zt().setFromObject(i),o=new O;a.getSize(o);let l=e.isGoalie?6.6:7.2,c=1;o.y>.05&&(o.y<4.2||o.y>12.5)&&(c=l/o.y);let u=e.build||{heightFt:6,widthScale:1,reachScale:1},h=(u.heightFt||6)/6,d=u.widthScale||1,f=u.reachScale||h;i.scale.set(c*f,c*h,c*d);let m=new Zt().setFromObject(i);isFinite(m.min.y)&&(i.position.y-=m.min.y);let y=new Map,_=null;if(i.traverse(p=>{if(p.name==="CaptainBadge"&&(p.visible=!!e.isCaptain),!p.isMesh)return;(p.name==="TorsoJersey"||p.name==="GoalieTorso")&&(_=p),p.castShadow=!bv.test(p.name||""),p.receiveShadow=!1;let x=b=>{if(!b)return b;if(y.has(b))return y.get(b);let g=b.clone();!g.transparent&&g.opacity>=.999&&(g.side=mn);let S=(g.name||"").toLowerCase();return S.includes("jerseyprimary")||S.includes("jerseytrim")||S==="jersey"?g.color.setHex(r):S.includes("goaliemaskteam")?g.color.setHex(s.skater):S.includes("helmetprimary")||S==="helmet"?g.color.setHex(e.isGoalie?s.skater:s.helmet):S.includes("pantsdark")&&s.pants?g.color.setHex(s.pants):S.includes("captaingold")&&n==="yellow"&&g.color.setHex(1976635),y.set(b,g),g};Array.isArray(p.material)?p.material=p.material.map(x):p.material&&(p.material=x(p.material))}),_&&t){let p=_.getObjectByName("JerseyCrest");p&&_.remove(p),_.geometry.boundingBox||_.geometry.computeBoundingBox();let x=_.geometry.boundingBox?_.geometry.boundingBox.max.x:e.isGoalie?.91:.76,b=e.isGoalie?1.46:1.24,g=new Rn(b,b),S=new pt({map:t,transparent:!0,alphaTest:.04,roughness:.5,metalness:.04,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),w=new Fe(g,S);w.name="JerseyCrest",w.position.set(x+.014,e.isGoalie?.08:.04,0),w.rotation.y=Math.PI/2,w.castShadow=!1,w.receiveShadow=!1,_.add(w)}}var Lo=class{constructor(e,t={}){this.container=e,this.modelLoader=typeof t.modelLoader=="function"?t.modelLoader:null,this.cameraMode="broadcast",this.qualityPreset="high",this.disposed=!1,this.renderer=new Wa({antialias:!0,powerPreference:"high-performance"}),this.renderer.shadowMap.enabled=!1,this.renderer.shadowMap.type=xo,this.renderer.toneMapping=jc,this.renderer.toneMappingExposure=1.08,this.renderer.domElement.className="webgl-canvas",this.container.appendChild(this.renderer.domElement),this.scene=new $a,this.scene.background=new He(594207),this.scene.fog=new Xa(594207,.0022),this.camera=new Nt(40,2,1,650),this.camera.position.set(100,82,158),this.camTarget=new O(100,1.5,50),this.camera.lookAt(this.camTarget),this.controls=new Ao(this.camera,this.renderer.domElement),this.controls.target.copy(this.camTarget),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.minDistance=8,this.controls.maxDistance=270,this.controls.maxPolarAngle=Math.PI*.475,this.controls.enabled=!1,this.raycaster=new _o,this.icePlane=new on(new O(0,1,0),0),this.softShadowTex=gv(),this.playerShadowMat=new bt({map:this.softShadowTex,transparent:!0,opacity:1,depthWrite:!1,toneMapped:!1}),this.netShadowMat=new bt({map:this.softShadowTex,transparent:!0,opacity:.82,depthWrite:!1,toneMapped:!1}),this.gltfLoader=new Ro,this.templates={skater:null,goalie:null,goalNet:null,puck:null},this.customTemplates=new Map,this.loadingCustomModels=new Set,this.logoTextures=new Map,this.lastHomeCenterKey="",this.currentHomeTeamId="red",this.playerActors=new Map,this.goalNetAnchors=[],this.passPillPool=[],this.puckElevation=0,this.prevPuckShot=!1,this.shotOriginDist=50,this._buildLighting(),this._buildArenaAndRink(),this._buildPuckAndTrails(),this._buildAIOverlayObjects(),this._loadGLBModels(),this._unsubscribeLogos=Zr(()=>this._refreshLogos()),this.resize()}_buildLighting(){let e=new fo(14412542,1976635,.95);e.position.set(100,120,50),this.scene.add(e);let t=new ji(16777215,1.55);t.position.set(85,115,95),t.target.position.set(100,0,50),t.castShadow=!1,t.shadow.mapSize.set(1536,1536),t.shadow.camera.left=-112,t.shadow.camera.right=112,t.shadow.camera.top=68,t.shadow.camera.bottom=-68,t.shadow.camera.near=25,t.shadow.camera.far=260,t.shadow.bias=-6e-4,this.keyLight=t,this.scene.add(t,t.target);let n=new ji(12573694,.65);n.position.set(115,78,-55),n.target.position.set(100,0,50),this.scene.add(n,n.target),this.goalBeacons={left:this._createGoalBeacon(6.2,50),right:this._createGoalBeacon(193.8,50)}}_createGoalBeacon(e,t){let n=new Ze;n.position.set(e,0,t);let s=new Fe(new oi(.28,.34,4.2,12),new pt({color:3359061,metalness:.6,roughness:.35}));s.position.y=2.1;let r=new pt({color:8330525,emissive:15680580,emissiveIntensity:.12,roughness:.2}),a=new Fe(new Ei(.85,16,12),r);a.position.y=4.55;let o=new wr(9.5,24);o.rotateX(-Math.PI/2);let l=new bt({color:15680580,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1}),c=new Fe(o,l);return c.position.set(e<100?4.5:-4.5,.028,0),c.visible=!1,n.add(s,a,c),this.scene.add(n),{bulbMat:r,glowDisc:c,glowMat:l}}_buildArenaAndRink(){let e=new Fe(new Rn(520,360),new pt({color:725796,roughness:.9,metalness:.05}));e.rotation.x=-Math.PI/2,e.position.set(100,-.15,50),this.scene.add(e);let t=new Ze,n=new pt({color:1121331,roughness:.85});for(let x=0;x<3;x++){let b=-14-x*9,g=ui(b-7),S=ui(b);g.holes.push(S);let w=new Vs(g,{depth:3.5+x*3.2,bevelEnabled:!1,curveSegments:24});w.rotateX(Math.PI/2),w.translate(0,3.5+x*3.2,0),t.add(new Fe(w,n))}At(t),this.scene.add(t);let s=this.renderer.capabilities.getMaxAnisotropy(),{canvas:r,texture:a}=_v(s);this.iceCanvas=r,this.iceTexture=a;let o=ui(0),l=new oo(o,40),c=l.attributes.position,u=new Float32Array(c.count*2);for(let x=0;x<c.count;x++){let b=c.getX(x),g=c.getY(x);u[x*2]=b/H.W,u[x*2+1]=1-g/H.H}l.setAttribute("uv",new vt(u,2)),l.rotateX(Math.PI/2);let h=l.getIndex();if(h){let x=h.array;for(let b=0;b<x.length;b+=3){let g=x[b+1];x[b+1]=x[b+2],x[b+2]=g}h.needsUpdate=!0}l.computeVertexNormals();let d=new pt({map:a,roughness:.22,metalness:.04}),f=new Fe(l,d);f.receiveShadow=!0,this.scene.add(f);let m=new Ki(3.5,4.5,36);m.rotateX(-Math.PI/2),this.faceoffRing=new Fe(m,new bt({color:16096779,transparent:!0,opacity:.85,side:Rt})),this.faceoffRing.position.set(100,.04,50),this.scene.add(this.faceoffRing),this.scene.add(yv());let y=(x,b)=>{let g=new Ze;g.position.set(x,0,50),g.rotation.y=b;let S=new Fe(wf,this.netShadowMat);S.position.set(-2.3,.018,0),S.scale.set(8.8,16.6,1),g.add(S);let w=new Ze;return w.add(vv()),g.add(w),g.userData.netMount=w,g},_=y(H.GOAL_LEFT_X,0),p=y(H.GOAL_RIGHT_X,Math.PI);this.scene.add(_,p),this.goalNetAnchors=[_,p],this.coachesBench=Sf(this.scene,s)}_buildPuckAndTrails(){this.puckAnchor=new Ze;let e=new Fe(new oi(H.PUCK_R,H.PUCK_R,.3,24),new bt({color:0,toneMapped:!1}));e.position.y=.15,e.castShadow=!0,this.puckAnchor.add(e),this.scene.add(this.puckAnchor);let t=new wr(H.PUCK_R*1.12,20);t.rotateX(-Math.PI/2),this.puckShadowDisc=new Fe(t,new bt({color:0,transparent:!0,opacity:.28})),this.puckShadowDisc.position.y=.03,this.scene.add(this.puckShadowDisc);let n=19,s=new Float32Array(n*2*3),r=new Float32Array(n*2*4),a=[];for(let o=0;o<n-1;o++){let l=o*2,c=l+1,u=l+2,h=l+3;a.push(l,c,u,c,h,u)}this.trailRibbonGeo=new Mt,this.trailRibbonGeo.setAttribute("position",new vt(s,3)),this.trailRibbonGeo.setAttribute("color",new vt(r,4)),this.trailRibbonGeo.setIndex(a),this.trailRibbonGeo.setDrawRange(0,0),this.trailRibbonMesh=new Fe(this.trailRibbonGeo,new bt({vertexColors:!0,transparent:!0,depthWrite:!1,side:Rt,toneMapped:!1})),this.trailRibbonMesh.renderOrder=2,this.scene.add(this.trailRibbonMesh)}_buildAIOverlayObjects(){this.overlayGroup=new Ze,this.scene.add(this.overlayGroup),this.moveLines=[];for(let n=0;n<8;n++){let s=new Mt().setFromPoints([new O,new O]),r=new Ws({color:3900150,dashSize:1.6,gapSize:1.4,transparent:!0,opacity:.42}),a=new kn(s,r);a.visible=!1,this.overlayGroup.add(a),this.moveLines.push(a)}let e=this.renderer.capabilities.getMaxAnisotropy();this.passLines=[];for(let n=0;n<3;n++){let s=new Mt().setFromPoints([new O,new O]),r=new Ws({color:1096065,dashSize:2,gapSize:1.4,transparent:!0,opacity:.88}),a=new kn(s,r);a.visible=!1,this.overlayGroup.add(a);let o=Tf(e,10,3.75,256,96);o.mesh.visible=!1,this.overlayGroup.add(o.mesh),this.passLines.push({line:a,mat:r,decal:o})}let t=new Mt().setFromPoints([new O,new O]);this.shotMat=new Ws({color:15680580,dashSize:1.4,gapSize:1.1,transparent:!0,opacity:.85}),this.shotLine=new kn(t,this.shotMat),this.shotLine.visible=!1,this.overlayGroup.add(this.shotLine)}_loadModelGltf(e,t,n=null){let s=String(e||""),r=s.split("?")[0].split("/").pop();if(this.modelLoader&&r){Promise.resolve(this.modelLoader(r)).then(o=>{this.disposed||!o||this.gltfLoader.parse(o,"",t,l=>{n&&n(l)})}).catch(o=>{n&&n(o)});return}let a=s.startsWith("./")?kr(s):s;this.gltfLoader.load(a,t,void 0,n||void 0)}_loadGLBModels(){this._loadModelGltf(Po.goalNet,e=>{if(!this.disposed){this.templates.goalNet=e;for(let t of this.goalNetAnchors){let n=t.userData.netMount||t;n.clear();let s=e.scene.clone(!0),r=null;s.traverse(a=>{a.isMesh&&(a.castShadow=!0,a.receiveShadow=!1,a.material&&a.material.name==="GoalNetting"&&(r||(r=a.material.clone(),r.transparent=!0,r.opacity=.34,r.side=Rt,r.depthWrite=!1),a.material=r))}),At(s),n.add(s)}}}),this._loadModelGltf(Po.puck,e=>{if(this.disposed)return;this.templates.puck=e,this.puckAnchor.clear();let t=e.scene.clone(!0),n=new bt({color:0,toneMapped:!1});t.traverse(s=>{s.isMesh&&(s.material=n,s.castShadow=!0,s.receiveShadow=!1)}),this.puckAnchor.add(t)}),this._loadModelGltf(Po.skater,e=>{this.disposed||(this.templates.skater=e,this._refreshPlayerModels(!1))}),this._loadModelGltf(Po.goalie,e=>{this.disposed||(this.templates.goalie=e,this._refreshPlayerModels(!0))})}_requestCustomModel(e){!e||this.customTemplates.has(e)||this.loadingCustomModels.has(e)||(this.loadingCustomModels.add(e),this._loadModelGltf(e,t=>{if(this.loadingCustomModels.delete(e),!this.disposed){this.customTemplates.set(e,t);for(let n of this.playerActors.values())n.player.model===e&&this._populateActorModel(n)}},t=>{this.loadingCustomModels.delete(e),console.warn(`Custom model failed to load (${e}), using role fallback:`,t)}))}_refreshPlayerModels(e){for(let t of this.playerActors.values())t.player.isGoalie===e&&!(t.player.model&&this.customTemplates.has(t.player.model))&&this._populateActorModel(t)}_getLogoTexture(e){let t=vn[e]||vn.blue,n=$n(e,t),s=`${e}|${n}`;if(this.logoTextures.has(s)){let c=this.logoTextures.get(s),u=Ln(e,t);return u&&u.complete&&u.naturalWidth>0&&c.sourceImg!==u&&(c.sourceImg=u,c.ctx.clearRect(0,0,256,256),c.ctx.drawImage(u,0,0,256,256),c.texture.needsUpdate=!0),c.texture}let r=document.createElement("canvas");r.width=256,r.height=256;let a=r.getContext("2d"),o=new ai(r);o.colorSpace=Tt,o.anisotropy=Math.min(4,this.renderer.capabilities.getMaxAnisotropy());let l=Ln(e,t);return l&&l.complete&&l.naturalWidth>0&&(a.drawImage(l,0,0,256,256),o.needsUpdate=!0),this.logoTextures.set(s,{canvas:r,ctx:a,texture:o,sourceImg:l}),o}_refreshLogos(){if(!this.disposed){for(let[e,t]of this.logoTextures.entries()){let n=e.split("|")[0],s=vn[n]||vn.blue,r=Ln(n,s);r&&r.complete&&r.naturalWidth>0&&(t.sourceImg=r,t.ctx.clearRect(0,0,256,256),t.ctx.drawImage(r,0,0,256,256),t.texture.needsUpdate=!0)}this.lastHomeCenterKey=""}}_updateCenterIceLogo(e){if(!this.iceCanvas||!this.iceTexture)return;let t=e.matchup&&e.matchup.right||"red";this.currentHomeTeamId=t;let n=vn[t]||vn.red,s=$n(t,n),r=Ln(t,n),a=!!(r&&r.complete&&r.naturalWidth>0),o=`${t}|${s}|${n.hex}|${a?1:0}`;this.lastHomeCenterKey!==o&&(this.lastHomeCenterKey=o,Rf(this.iceCanvas,a?r:null,n),this.iceTexture.needsUpdate=!0)}_applyPixelRatio(e,t){let n=window.devicePixelRatio||1,s=1;if(this.qualityPreset==="ultra")s=Math.min(n,2);else if(this.qualityPreset==="high"){let r=Math.max(1,Math.sqrt(145e4/Math.max(1,e*t)));s=Math.min(n,2,r)}else this.qualityPreset==="balanced"?s=Math.min(n,1):s=Math.min(n,.85);this.renderer.setPixelRatio(s)}setQualityPreset(e){this.qualityPreset=e||"high";let t=this.qualityPreset==="ultra";this.renderer.shadowMap.enabled=t,t?(this.renderer.shadowMap.type=xo,this.keyLight&&(this.keyLight.castShadow=!0,this.keyLight.shadow.mapSize.set(1536,1536)),this.playerShadowMat.opacity=.14,this.netShadowMat.opacity=.16):(this.keyLight&&(this.keyLight.castShadow=!1,this.keyLight.shadow&&this.keyLight.shadow.map&&(this.keyLight.shadow.map.dispose(),this.keyLight.shadow.map=null)),this.playerShadowMat.opacity=this.qualityPreset==="performance"?.82:1,this.netShadowMat.opacity=this.qualityPreset==="performance"?.68:.82),this.renderer.shadowMap.needsUpdate=!0,this.resize()}_populateActorModel(e){e.VisualMount.clear(),e.mixer=null;let t=e.player.model||null;t&&!this.customTemplates.has(t)&&this._requestCustomModel(t);let n=t?this.customTemplates.get(t):null,s=n||(e.player.isGoalie?this.templates.goalie:this.templates.skater),r;s&&s.scene?(r=xf(s.scene),s.animations&&s.animations.length>0&&(e.mixer=new Pr(r),e.mixer.clipAction(s.animations[0]).play())):r=xv(e.player.isGoalie);let a=e.player.teamId||e.player.team||"blue",o=this._getLogoTexture(a);Mv(r,e.player,o),Mf(r,e.player);let l={hip:r.getObjectByName("HipPivot"),head:r.getObjectByName("HeadPivot"),torsoProps:r.getObjectByName("CustomTorsoProps"),legL:r.getObjectByName("LegLeftPivot"),legR:r.getObjectByName("LegRightPivot"),armL:r.getObjectByName("ArmLeftPivot"),armR:r.getObjectByName("ArmRightPivot"),stick:r.getObjectByName("StickPivot"),padL:r.getObjectByName("PadLeftPivot"),padR:r.getObjectByName("PadRightPivot"),kneeL:r.getObjectByName("KneeLeftPivot"),kneeR:r.getObjectByName("KneeRightPivot"),glove:r.getObjectByName("GloveArmPivot"),blocker:r.getObjectByName("BlockerArmPivot"),captainBadge:r.getObjectByName("CaptainBadge")},c=new Set(["CaptainBadge","JerseyCrest"]);l.hip&&At(l.hip,new Set(["HeadPivot","CustomTorsoProps","LegLeftPivot","LegRightPivot","ArmLeftPivot","ArmRightPivot","PadLeftPivot","PadRightPivot","GloveArmPivot","BlockerArmPivot"]),c),l.torsoProps&&At(l.torsoProps,void 0,c),l.head&&At(l.head),l.legL&&At(l.legL),l.legR&&At(l.legR),l.armL&&At(l.armL),l.armR&&At(l.armR,new Set(["StickPivot"])),l.stick&&At(l.stick),l.padL&&At(l.padL,new Set(["KneeLeftPivot"])),l.kneeL&&At(l.kneeL),l.padR&&At(l.padR,new Set(["KneeRightPivot"])),l.kneeR&&At(l.kneeR),l.glove&&At(l.glove),l.blocker&&At(l.blocker),e.VisualMount.add(r),e.nodes=l,e.baseHipY=l.hip?l.hip.position.y:e.player.isGoalie?2.92:3.15,e.modelSig=Af(e.player,!!n)}_ensureActor(e){let t=this.playerActors.get(e.id);if(t){t.player=e;let y=!!(e.model&&this.customTemplates.has(e.model)),_=Af(e,y);return t.modelSig!==_&&this._populateActorModel(t),t}let n=new Ze,s=new Ze;n.add(s);let r=new Fe(wf,this.playerShadowMat);r.position.y=.022,this.scene.add(r);let a=new Ki(e.r+.85,e.r+1.65,32);a.rotateX(-Math.PI/2);let o=new Fe(a,new bt({color:16096779,side:Rt}));o.position.y=.05,o.visible=!1,n.add(o);let l=new Ki(e.r+.1,e.r+.78,32);l.rotateX(-Math.PI/2);let c=new bt({color:e.isGoalie?16096779:1096065,transparent:!0,opacity:.92,side:Rt}),u=new Fe(l,c);u.position.y=.06,u.visible=!1,n.add(u);let h=new Ki(e.r+.35,e.r+1.15,32);h.rotateX(-Math.PI/2);let d=new Fe(h,new bt({color:16347926,transparent:!0,opacity:.85,side:Rt}));d.position.y=.07,d.visible=!1,n.add(d);let f=this.renderer.capabilities.getMaxAnisotropy(),m=Tf(f,22,6.875,512,160);return this.scene.add(m.mesh),this.scene.add(n),t={player:e,root:n,VisualMount:s,iceShadow:r,selRing:o,possRing:u,slapRing:d,iceLabel:m,nodes:{},mixer:null,stridePhase:Math.random()*Math.PI*2,actionSwing:0,prevFacing:e.facing,smoothBank:0,knockdownTilt:0,saveDrop:e.isGoalie?.34:0,hipPitch:e.isGoalie?-.1:0,saveSprawl:0,saveYaw:0,thighPitchL:e.isGoalie?.52:0,thighPitchR:e.isGoalie?.52:0,thighRollL:e.isGoalie?.18:0,thighRollR:e.isGoalie?-.18:0,kneeBendL:e.isGoalie?-.78:0,kneeBendR:e.isGoalie?-.78:0,kneeFlareL:e.isGoalie?-.1:0,kneeFlareR:e.isGoalie?.1:0,saveGlove:e.isGoalie?.18:0,saveBlocker:e.isGoalie?.14:0,baseHipY:e.isGoalie?2.92:3.15},this._populateActorModel(t),this.playerActors.set(e.id,t),t}setCameraMode(e){this.cameraMode=e,e==="orbit"?this.controls.enabled=!0:this.controls.enabled=!1}resize(){if(!this.container)return;let e=this.container.getBoundingClientRect(),t=Math.max(320,e.width),n=Math.max(160,e.height);this.camera.aspect=t/n,this.camera.updateProjectionMatrix(),this._applyPixelRatio(t,n),this.renderer.setSize(t,n,!1)}pickPlayerAtClientPos(e,t,n){let s=this.renderer.domElement.getBoundingClientRect(),r=new he((e-s.left)/s.width*2-1,-((t-s.top)/s.height)*2+1);this.raycaster.setFromCamera(r,this.camera);let a=[];for(let c of this.playerActors.values())a.push(c.VisualMount);let o=this.raycaster.intersectObjects(a,!0);if(o.length>0){let c=o[0].object;for(;c;){for(let[u,h]of this.playerActors.entries())if(h.VisualMount===c)return n.players.find(d=>d.id===u)||null;c=c.parent}}let l=new O;if(this.raycaster.ray.intersectPlane(this.icePlane,l)){let c=null,u=9.5;for(let h of n.players){let d=Math.hypot(h.x-l.x,h.y-l.z);d<u&&(u=d,c=h)}return c}return null}_animateActor(e,t,n){let s=e.player,r=t.puck.owner===s,a=Math.hypot(s.vx,s.vy);e.root.position.set(s.x,0,s.y),e.root.rotation.y=-s.facing;let o=s.facing-e.prevFacing;for(;o>Math.PI;)o-=Math.PI*2;for(;o<-Math.PI;)o+=Math.PI*2;e.prevFacing=s.facing;let l=n>1e-4?o/n:0,c=s.isGoalie||s.knockdownTimer>0?0:j(-l*(a/38)*.14,-.28,.28);e.smoothBank=et(e.smoothBank,c,j(n*10,0,1)),e.mixer&&e.mixer.update(n*j(a/28,.35,1.6));let u=e.nodes;if(u.captainBadge&&(u.captainBadge.visible=!!s.isCaptain),u.head&&!(s.knockdownTimer>0)){let x=-(Math.atan2(t.puck.y-s.y,t.puck.x-s.x)-s.facing);for(;x>Math.PI;)x-=Math.PI*2;for(;x<-Math.PI;)x+=Math.PI*2;u.head.rotation.y=et(u.head.rotation.y,j(x,-.62,.62),j(n*8,0,1))}if(s.isGoalie){let p=Math.hypot(t.puck.x-s.x,t.puck.y-s.y),x=t.puck.isShot&&t.puck.shotTeam!==s.team&&p<26,b=s.saveTimer>0&&s.saveType?s.saveType:x?"butterfly":null,g=s.saveSide||1,w=.35+(Math.sin(performance.now()*.006)*.025+j(a/22,0,1)*.06),A=-.1,L=0,v=0,M=.54,P=.54,U=.2,N=-.2,D=-.82,I=-.82,F=-.12,$=.12,G=.2,ae=.15;if(b==="butterfly"){let Ie=j(a/15,0,1)*Math.sin(performance.now()*.015)*.1;w=1.34,A=.05,M=.08,P=.08,U=.06+Ie,N=-.06+Ie,D=0,I=0,F=1.48,$=-1.48,G=.38,ae=.22}else b==="sprawl"?(w=1.44,A=-.22,L=g*1.32,v=g*.24,M=-.32,P=-.32,U=.28,N=-.28,D=-.35,I=-.35,F=.45,$=-.45,G=1.58,ae=1.22):b==="stack"?(w=1.36,A=.08,L=g*1.46,v=-g*.22,M=.64,P=.64,U=-.06,N=.06,D=-.14,I=-.14,F=0,$=0,G=1.62,ae=.65):b==="windmill"?(w=1.48,A=.16,M=.1,P=.1,U=1.28,N=-1.28,D=0,I=0,F=.26,$=-.26,G=1.68,ae=.85):b==="kick"?(w=1.18,A=.04,g<0?(M=.22,U=1.12,D=0,F=.38,P=.16,N=.16,I=-.05,$=-1.66):(M=.16,U=-.16,D=-.05,F=1.66,P=.22,N=-1.12,I=0,$=-.38),G=.55):b==="glove"?(w=.74,A=-.04,M=.56,P=.56,U=.05,N=-.05,D=-.62,I=-.62,F=.68,$=-.68,G=1.28):b==="blocker"&&(w=.7,A=-.04,M=.56,P=.56,U=.05,N=-.05,D=-.62,I=-.62,F=.62,$=-.62,ae=1.08);let ce=j(n*20,0,1);e.saveDrop=et(e.saveDrop,w,ce),e.hipPitch=et(e.hipPitch,A,ce),e.saveSprawl=et(e.saveSprawl,L,ce),e.saveYaw=et(e.saveYaw,v,ce),e.thighPitchL=et(e.thighPitchL,M,ce),e.thighPitchR=et(e.thighPitchR,P,ce),e.thighRollL=et(e.thighRollL,U,ce),e.thighRollR=et(e.thighRollR,N,ce),e.kneeBendL=et(e.kneeBendL,D,ce),e.kneeBendR=et(e.kneeBendR,I,ce),e.kneeFlareL=et(e.kneeFlareL,F,ce),e.kneeFlareR=et(e.kneeFlareR,$,ce),e.saveGlove=et(e.saveGlove,G,ce),e.saveBlocker=et(e.saveBlocker,ae,ce);let fe=(s.build&&s.build.heightFt||6)/6;e.VisualMount.rotation.x=e.saveSprawl,e.VisualMount.rotation.y=e.saveYaw,e.VisualMount.rotation.z=0,e.VisualMount.position.y=Math.abs(e.saveSprawl)*.58*fe,u.hip&&(u.hip.position.y=e.baseHipY-e.saveDrop,u.hip.rotation.z=e.hipPitch),u.padL&&(u.padL.rotation.x=e.thighRollL,u.padL.rotation.z=e.thighPitchL),u.padR&&(u.padR.rotation.x=e.thighRollR,u.padR.rotation.z=e.thighPitchR),u.kneeL&&(u.kneeL.rotation.x=e.kneeFlareL,u.kneeL.rotation.z=e.kneeBendL),u.kneeR&&(u.kneeR.rotation.x=e.kneeFlareR,u.kneeR.rotation.z=e.kneeBendR),u.glove&&(u.glove.rotation.z=e.saveGlove),u.blocker&&(u.blocker.rotation.z=e.saveBlocker),e.slapRing.visible=!1}else{let p=(s.build&&s.build.heightFt||6)/6,x=j(1/Math.pow(p,.55),.92,1.5),b=s.knockdownTimer>0,g=b?s.knockdownTimer>.32?1.32:s.knockdownTimer/.32*1.32:0;e.knockdownTilt=et(e.knockdownTilt,g,j(n*14,0,1)),e.VisualMount.rotation.x=e.smoothBank,e.VisualMount.rotation.z=e.knockdownTilt,e.VisualMount.position.y=e.knockdownTilt>.05?Math.sin(e.knockdownTilt)*.95*p:0;let S=b?0:j(a/36,0,1);a>1.2&&!b&&!(s.slapWindupTimer>0)?e.stridePhase+=n*(4.2+S*7.8)*x:e.stridePhase=et(e.stridePhase,0,j(n*6,0,1));let w=Math.sin(e.stridePhase)*.58*S,A=Math.max(0,Math.cos(e.stridePhase))*.16*S;u.legL&&(u.legL.rotation.z=w,u.legL.rotation.x=-A),u.legR&&(u.legR.rotation.z=-w,u.legR.rotation.x=Math.max(0,-Math.cos(e.stridePhase))*.16*S);let L=s.slapWindupTimer>0&&r,v=L?j(1-s.slapWindupTimer/(s.slapWindupTotal||.45),0,1):0,M=s.hitAnimTimer>0;u.hip&&(u.hip.position.y=e.baseHipY+Math.abs(Math.sin(e.stridePhase))*.16*S-(L?.25:0),u.hip.rotation.z=M?-.44:-.1*S-v*.16,u.hip.rotation.y=L?v*.42:s.slapFollowTimer>0?-.34:M?.36:0),u.armL&&(u.armL.rotation.z=M?.65:-w*.55);let P=0;if(L?P=-.35-v*1.18:s.slapFollowTimer>0?P=1.12:s.pickupCooldown>.22&&(s.aiTag==="SHOOT!"||s.aiTag.startsWith("PASS"))?P=.78:s.checkCooldown>1.05&&(P=.54),e.actionSwing=et(e.actionSwing,P,j(n*16,0,1)),u.armR){let U=r&&!L?Math.sin(performance.now()*.011)*.09:0;u.armR.rotation.z=e.actionSwing+U+w*.18}u.stick&&(u.stick.rotation.y=r&&!L?Math.sin(performance.now()*.011)*.12:0),e.slapRing.visible=L,L&&(e.slapRing.scale.setScalar(.85+v*.35),e.slapRing.material.color.setHex(v>.65?15680580:16347926))}if(e.iceShadow){let p=s.build||{},x=(p.heightFt||6)/6,b=Math.sqrt(p.widthScale||1);if(s.isGoalie)e.iceShadow.position.set(s.x+.45*x,.022,s.y-.85*x),e.iceShadow.scale.set(7.4*b,(7.6+e.saveDrop*2.4)*b,1);else{let g=e.knockdownTilt*1.4;e.iceShadow.position.set(s.x+.52*x,.022,s.y-.95*x),e.iceShadow.scale.set((6.8+g)*b*(.85+.15*x),(5.5+g)*b*(.85+.15*x),1)}}e.selRing.visible=s.id===t.selectedId,e.possRing.visible=r&&!(s.slapWindupTimer>0);let h=s.isCaptain?`${s.name} (C)`:s.name,f=t.showOverlay&&(!s.isGoalie||r||s.saveTimer>0)?s.aiTag:"",m=`${h}|${f}`,y=e.iceLabel,_=s.isGoalie?at(s.team)?s.x+2.5:s.x-2.5:j(s.x,12,H.W-12);if(y.mesh.position.set(_,.035,j(s.y+s.r+3.1,5,H.H-3)),y.lastKey!==m){y.lastKey=m;let{ctx:p,canvas:x,texture:b}=y;p.clearRect(0,0,x.width,x.height),p.textAlign="center",p.textBaseline="middle",p.fillStyle="#000000",p.font='800 44px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',p.fillText(h,x.width/2,50),f&&(p.fillStyle="rgba(0, 0, 0, 0.68)",p.font='700 29px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',p.fillText(f,x.width/2,102)),b.needsUpdate=!0}}_updatePuckAndBeacons(e,t){let n=e.puck;if(n.isShot&&!this.prevPuckShot){let d=at(n.shotTeam)?H.GOAL_RIGHT_X:H.GOAL_LEFT_X;this.shotOriginDist=Math.max(14,Math.hypot(d-n.x,50-n.y))}this.prevPuckShot=!!n.isShot;let s=0;if(n.isShot&&!n.owner){let d=at(n.shotTeam)?H.GOAL_RIGHT_X:H.GOAL_LEFT_X,f=Math.hypot(d-n.x,50-n.y),m=j(1-f/this.shotOriginDist,0,1),y=n.isSlapshot?3.35:2.65;s=Math.sin(Math.min(1,m*1.15)*Math.PI*.82)*y}this.puckElevation=n.owner?0:et(this.puckElevation,s,j(t*16,0,1)),this.puckAnchor.position.set(n.x,this.puckElevation,n.y);let r=Math.hypot(n.vx,n.vy);!n.owner&&r>5&&(this.puckAnchor.rotation.y+=t*r*.25),this.puckShadowDisc.position.set(n.x,.03,n.y);let a=j(1-this.puckElevation*.1,.6,1);this.puckShadowDisc.scale.setScalar(a);let o=n.trail||[],l=[];for(let d=0;d<o.length;d++)l.push(o[d]);if(l.push({x:n.x,y:n.y}),l.length>=2&&r>7){let d=this.trailRibbonGeo.attributes.position,f=this.trailRibbonGeo.attributes.color,m=Math.min(l.length,19),y=l.length-m,_=.45,p=.48,x=.53,b=n.owner?.3:.52,g=H.PUCK_R*1.05;n.isSlapshot?(b=.72,g=H.PUCK_R*1.65):n.isShot&&(b=.62,g=H.PUCK_R*1.35);for(let S=0;S<m;S++){let w=l[y+S],A=l[y+Math.max(0,S-1)],L=l[y+Math.min(m-1,S+1)],v=S/Math.max(1,m-1),M=.14+this.puckElevation*Math.pow(v,1.35),P=L.x-A.x,U=L.y-A.y,N=Math.hypot(P,U)||1;P/=N,U/=N;let D=-U,I=P,F=g*(.12+.88*v),$=S*2;d.setXYZ($,w.x+D*F,M,w.y+I*F),d.setXYZ($+1,w.x-D*F,M,w.y-I*F);let G=Math.pow(v,1.55)*b;f.setXYZW($,_,p,x,G),f.setXYZW($+1,_,p,x,G)}d.needsUpdate=!0,f.needsUpdate=!0,this.trailRibbonGeo.setDrawRange(0,(m-1)*6),this.trailRibbonMesh.visible=!0}else this.trailRibbonMesh.visible=!1;this.faceoffRing.visible=e.phase==="faceoff"||e.phase==="whistle",this.faceoffRing.visible&&e.nextFaceoffDot&&this.faceoffRing.position.set(e.nextFaceoffDot.x,.05,e.nextFaceoffDot.y);let c=.55+.45*Math.sin(performance.now()*.022),u=e.phase==="goal"&&e.statusTeam&&!at(e.statusTeam),h=e.phase==="goal"&&e.statusTeam&&at(e.statusTeam);this.goalBeacons.left.bulbMat.emissiveIntensity=u?2.6*c:.08,this.goalBeacons.left.glowDisc.visible=!!u,u&&(this.goalBeacons.left.glowMat.opacity=.36*c),this.goalBeacons.right.bulbMat.emissiveIntensity=h?2.6*c:.08,this.goalBeacons.right.glowDisc.visible=!!h,h&&(this.goalBeacons.right.glowMat.opacity=.36*c)}_updateAIOverlay3D(e){if(this.overlayGroup.visible=!!e.showOverlay,!e.showOverlay){for(let s of this.passLines)s.decal.mesh.visible=!1;return}let t=e.puck.owner;for(let s=0;s<this.moveLines.length;s++){let r=this.moveLines[s],a=e.players[s];if(!a||a.isGoalie||a===t||Math.hypot(a.targetX-a.x,a.targetY-a.y)<4){r.visible=!1;continue}r.visible=!0;let o=vn[a.teamId||a.team]||vn.blue;r.material.color.setHex(a.teamId==="white"?4674921:o.skater);let l=r.geometry.attributes.position;l.setXYZ(0,a.x,.12,a.y),l.setXYZ(1,a.targetX,.12,a.targetY),l.needsUpdate=!0,r.computeLineDistances()}let n=t&&!t.isGoalie&&t.debugScores&&t.debugScores.passOptions||[];for(let s=0;s<this.passLines.length;s++){let r=this.passLines[s],a=n[s];if(!a||!t){r.line.visible=!1,r.decal.mesh.visible=!1;continue}let o=a.target;r.line.visible=!0,r.mat.color.setHex(a.blocked?15680580:a.score>=52?1096065:6583435),r.mat.opacity=a.score>=52&&!a.blocked?.9:.48;let l=r.line.geometry.attributes.position;l.setXYZ(0,t.x,.1,t.y),l.setXYZ(1,o.x,.1,o.y),l.needsUpdate=!0,r.line.computeLineDistances();let c=`P:${a.score}`,u=r.decal;u.mesh.visible=!0,u.mesh.position.set((t.x+o.x)*.5,.055,(t.y+o.y)*.5+1.8),u.lastKey!==c&&(u.lastKey=c,u.ctx.clearRect(0,0,u.canvas.width,u.canvas.height),u.ctx.fillStyle="#000000",u.ctx.font='800 46px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',u.ctx.textAlign="center",u.ctx.textBaseline="middle",u.ctx.fillText(c,u.canvas.width/2,u.canvas.height/2),u.texture.needsUpdate=!0)}if(t&&!t.isGoalie&&t.debugScores&&t.debugScores.shoot>20){let s=Xn(t.team);this.shotLine.visible=!0,this.shotMat.color.setHex(t.debugScores.shoot>=52?15680580:16096779);let r=this.shotLine.geometry.attributes.position;r.setXYZ(0,t.x,.12,t.y),r.setXYZ(1,s,.8,50),r.needsUpdate=!0,this.shotLine.computeLineDistances()}else this.shotLine.visible=!1}_updateCamera(e,t){if(this.cameraMode==="orbit"){this.controls.update();return}let n=e.puck;if(this.cameraMode==="broadcast"){let s=j(100+(n.x-100)*.38,66,134),r=j(50+(n.y-50)*.16,42,58),a=new O(s,76,152),o=new O(s,1.4,r-2);this.camera.position.lerp(a,j(t*3.6,0,1)),this.camTarget.lerp(o,j(t*4.5,0,1)),this.camera.lookAt(this.camTarget),this.controls.target.copy(this.camTarget)}else if(this.cameraMode==="action"){let s=n.x<100?j(n.x+52,65,145):j(n.x-52,55,135),r=new O(s,34,114),a=new O(j(n.x,22,178),2.2,j(n.y,18,82));this.camera.position.lerp(r,j(t*2.4,0,1)),this.camTarget.lerp(a,j(t*4.2,0,1)),this.camera.lookAt(this.camTarget),this.controls.target.copy(this.camTarget)}}render(e,t){this._updateCenterIceLogo(e);for(let n of e.players){let s=this._ensureActor(n);this._animateActor(s,e,t)}this.coachesBench&&this.coachesBench.update(e,t),this._updatePuckAndBeacons(e,t),this._updateAIOverlay3D(e),this._updateCamera(e,t),this.renderer.render(this.scene,this.camera)}};var Yh={aragorn:"./models/aragorn.glb",legolas:"./models/legolas.glb",gimli:"./models/gimli.glb",boromir:"./models/boromir.glb",frodo:"./models/frodo.glb","frodo baggins":"./models/frodo.glb",sam:"./models/sam.glb",samwise:"./models/sam.glb","sam gamgee":"./models/sam.glb",merry:"./models/merry.glb","merry brandybuck":"./models/merry.glb",pippin:"./models/pippin.glb","pippin took":"./models/pippin.glb",faramir:"./models/faramir.glb",eowyn:"./models/eowyn.glb",arwen:"./models/arwen.glb",haldir:"./models/haldir.glb",eomer:"./models/eomer.glb",azog:"./models/azog.glb",balin:"./models/balin.glb"},qh=["breeland","buckland","dale","erebor","hobbiton","ironhills","laketown","lindon","lothlorien","micheldelving","minastirith","mirkwood","moria","osgiliath","rivendell","rohan","thorinshall"],zn={breeland:{team_id:"breeland",team_name:"Brigands",home:"Breeland",name:"Breeland Brigands",short:"BRE",conference:"west",coach:"Gaffer Gamgee",color_1:"194,135,20",logoUrl:"./logos/breeland.png",players:[{player_id:"imrahil",name:"Imrahil",race:"man",position:"captain",rating:88},{player_id:"eowyn",name:"Eowyn",race:"man",position:"forward",rating:88},{player_id:"madril",name:"Madril",race:"man",position:"defender",rating:86},{player_id:"nori",name:"Nori",race:"dwarf",position:"goalie",rating:84}]},buckland:{team_id:"buckland",team_name:"Bounders",home:"Buckland",name:"Buckland Bounders",short:"BUK",conference:"west",coach:"Mr. Grubb",color_1:"29,28,20",logoUrl:"./logos/buckland.png",players:[{player_id:"boromir",name:"Boromir",race:"man",position:"captain",rating:93},{player_id:"haldir",name:"Haldir",race:"elf",position:"forward",rating:92},{player_id:"billferney",name:"Bill Ferny",race:"man",position:"defender",rating:81},{player_id:"fili",name:"Fili",race:"dwarf",position:"goalie",rating:92}]},dale:{team_id:"dale",team_name:"Traders",home:"Dale",name:"Dale Traders",short:"DAL",conference:"east",coach:"Gandalf",color_1:"201,45,39",logoUrl:"./logos/dale.png",players:[{player_id:"gorbag",name:"Gorbag",race:"orc",position:"captain",rating:84},{player_id:"torchorc",name:"Torch Orc",race:"orc",position:"forward",rating:86},{player_id:"celebrimbor",name:"Celebrimbor",race:"elf",position:"defender",rating:86},{player_id:"theodred",name:"Theodred",race:"man",position:"goalie",rating:91}]},erebor:{team_id:"erebor",team_name:"Forge",home:"Erebor",name:"Erebor Forge",short:"ERB",conference:"east",coach:"Galadriel",color_1:"255,128,0",logoUrl:"./logos/erebor.png",players:[{player_id:"faramir",name:"Faramir",race:"man",position:"captain",rating:90},{player_id:"arwen",name:"Arwen",race:"elf",position:"forward",rating:88},{player_id:"ugluk",name:"Ugluk",race:"orc",position:"defender",rating:85},{player_id:"duriniv",name:"Durin IV",race:"dwarf",position:"goalie",rating:88}]},hobbiton:{team_id:"hobbiton",team_name:"Harvesters",home:"Hobbiton",name:"Hobbiton Harvesters",short:"HOB",conference:"west",coach:"King of the Dead",color_1:"81,209,83",logoUrl:"./logos/hobbiton.png",players:[{player_id:"lindir",name:"Lindir",race:"elf",position:"captain",rating:82},{player_id:"alfrid",name:"Alfrid",race:"man",position:"forward",rating:78},{player_id:"pippin",name:"Pippin Took",race:"hobbit",position:"defender",rating:79},{player_id:"mouthofsauron",name:"Mouth of Sauron",race:"man",position:"goalie",rating:82}]},ironhills:{team_id:"ironhills",team_name:"Breakers",home:"Iron Hills",name:"Iron Hills Breakers",short:"IRH",conference:"east",coach:"Treebeard",color_1:"183,65,14",logoUrl:"./logos/ironhills.png",players:[{player_id:"thorin",name:"Thorin Oakenshield",race:"dwarf",position:"captain",rating:91},{player_id:"bard",name:"Bard",race:"man",position:"forward",rating:88},{player_id:"dwalin",name:"Dwalin",race:"dwarf",position:"defender",rating:93},{player_id:"shagrat",name:"Shagrat",race:"orc",position:"goalie",rating:84}]},laketown:{team_id:"laketown",team_name:"Piermen",home:"Lake-Town",name:"Lake-Town Piermen",short:"LKT",conference:"east",coach:"Pallando",color_1:"50,100,102",logoUrl:"./logos/laketown.png",players:[{player_id:"isildur",name:"Isildur",race:"man",position:"captain",rating:96},{player_id:"grimbold",name:"Grimbold",race:"man",position:"forward",rating:85},{player_id:"smeagol",name:"Smeagol",race:"hobbit",position:"defender",rating:75},{player_id:"gamling",name:"Gamling",race:"man",position:"goalie",rating:85}]},lindon:{team_id:"lindon",team_name:"Voyagers",home:"Lindon",name:"Lindon Voyagers",short:"LIN",conference:"west",coach:"Witch King of Angmar",color_1:"191,185,179",logoUrl:"./logos/lindon.png",players:[{player_id:"bilbo",name:"Bilbo",race:"hobbit",position:"captain",rating:82},{player_id:"ori",name:"Ori",race:"dwarf",position:"forward",rating:83},{player_id:"oin",name:"Oin",race:"dwarf",position:"defender",rating:80},{player_id:"celeborn",name:"Celeborn",race:"elf",position:"goalie",rating:90}]},lothlorien:{team_id:"lothlorien",team_name:"Mallorn",home:"Lothlorien",name:"Lothlorien Mallorn",short:"LOR",conference:"east",coach:"Saruman",color_1:"252,249,4",logoUrl:"./logos/lothlorien.png",players:[{player_id:"elendil",name:"Elendil",race:"man",position:"captain",rating:98},{player_id:"anarion",name:"Anarion",race:"man",position:"forward",rating:93},{player_id:"frodo",name:"Frodo Baggins",race:"hobbit",position:"defender",rating:74},{player_id:"gothmog",name:"Gothmog",race:"orc",position:"goalie",rating:80}]},micheldelving:{team_id:"micheldelving",team_name:"Mathoms",home:"Michel Delving",name:"Michel Delving Mathoms",short:"MDV",conference:"west",coach:"Beorn",color_1:"181,90,232",logoUrl:"./logos/micheldelving.png",players:[{player_id:"eomer",name:"Eomer",race:"man",position:"captain",rating:93},{player_id:"bolg",name:"Bolg",race:"orc",position:"forward",rating:92},{player_id:"snaga",name:"Snaga",race:"orc",position:"defender",rating:80},{player_id:"bifur",name:"Bifur",race:"dwarf",position:"goalie",rating:84}]},minastirith:{team_id:"minastirith",team_name:"Citadel",home:"Minas Tirith",name:"Minas Tirith Citadel",short:"MTR",conference:"east",coach:"Will Whitfoot",color_1:"222,217,205",logoUrl:"./logos/minastirith.png",players:[{player_id:"dainii",name:"Dain Ironfoot",race:"dwarf",position:"captain",rating:91},{player_id:"denethor",name:"Denethor",race:"man",position:"forward",rating:78},{player_id:"deagol",name:"Deagol",race:"hobbit",position:"defender",rating:74},{player_id:"beregrond",name:"Beregrond",race:"man",position:"goalie",rating:85}]},mirkwood:{team_id:"mirkwood",team_name:"Shadows",home:"Mirkwood",name:"Mirkwood Shadows",short:"MRK",conference:"east",coach:"Radagast",color_1:"50,79,50",logoUrl:"./logos/mirkwood.png",players:[{player_id:"legolas",name:"Legolas",race:"elf",position:"captain",rating:93},{player_id:"rumil",name:"Rumil",race:"elf",position:"forward",rating:90},{player_id:"irolas",name:"Irolas",race:"man",position:"defender",rating:82},{player_id:"dori",name:"Dori",race:"dwarf",position:"goalie",rating:83}]},moria:{team_id:"moria",team_name:"Miners",home:"Moria",name:"Moria Miners",short:"MOR",conference:"west",coach:"Alatar",color_1:"252,0,0",logoUrl:"./logos/moria.png",players:[{player_id:"azog",name:"Azog",race:"orc",position:"captain",rating:95},{player_id:"grishnakh",name:"Grishnakh",race:"orc",position:"forward",rating:78},{player_id:"balin",name:"Balin",race:"dwarf",position:"defender",rating:84},{player_id:"merry",name:"Merry Brandybuck",race:"hobbit",position:"goalie",rating:80}]},osgiliath:{team_id:"osgiliath",team_name:"Bridgeguard",home:"Osgiliath",name:"Osgiliath Bridgeguard",short:"OSG",conference:"east",coach:"Khamul the Easterling",color_1:"3,101,217",logoUrl:"./logos/osgiliath.png",players:[{player_id:"aragorn",name:"Aragorn",race:"man",position:"captain",rating:95},{player_id:"wormtongue",name:"Wormtongue",race:"man",position:"forward",rating:80},{player_id:"lurtz",name:"Lurtz",race:"orc",position:"defender",rating:91},{player_id:"bombur",name:"Bombur",race:"dwarf",position:"goalie",rating:82}]},rivendell:{team_id:"rivendell",team_name:"Arrows",home:"Rivendell",name:"Rivendell Arrows",short:"RIV",conference:"west",coach:"Cirdan",color_1:"0,252,252",logoUrl:"./logos/rivendell.png",players:[{player_id:"kili",name:"Kili",race:"dwarf",position:"captain",rating:92},{player_id:"tauriel",name:"Tauriel",race:"elf",position:"forward",rating:90},{player_id:"mablung",name:"Mablung",race:"man",position:"defender",rating:88},{player_id:"samwise",name:"Sam Gamgee",race:"hobbit",position:"goalie",rating:85}]},rohan:{team_id:"rohan",team_name:"Riders",home:"Rohan",name:"Rohan Riders",short:"ROH",conference:"east",coach:"Gwaihir",color_1:"71,125,89",logoUrl:"./logos/rohan.png",players:[{player_id:"gimli",name:"Gimli",race:"dwarf",position:"captain",rating:93},{player_id:"thranduil",name:"Thranduil",race:"elf",position:"forward",rating:92},{player_id:"bofur",name:"Bofur",race:"dwarf",position:"defender",rating:86},{player_id:"hama",name:"Hama",race:"man",position:"goalie",rating:85}]},thorinshall:{team_id:"thorinshall",team_name:"Hammers",home:"Thorin's Hall",name:"Thorin's Hall Hammers",short:"THH",conference:"west",coach:"Sauron",color_1:"16,42,62",logoUrl:"./logos/thorinshall.png",players:[{player_id:"theoden",name:"Theoden",race:"man",position:"captain",rating:86},{player_id:"rosie",name:"Rosie Cotton",race:"hobbit",position:"forward",rating:74},{player_id:"elrond",name:"Elrond",race:"elf",position:"defender",rating:94},{player_id:"gloin",name:"Gloin",race:"dwarf",position:"goalie",rating:86}]}},Br={};for(let i of qh){let e=zn[i];ko(i,{label:e.name,short:e.short,primary:e.color_1,logoUrl:e.logoUrl});for(let t of e.players)Br[t.player_id.toLowerCase()]=t.race,Br[t.name.toLowerCase()]=t.race}var Do={elendil:{heightFt:6.6,widthScale:1.06,reachScale:1.06,mass:1.16,radius:3.5},isildur:{heightFt:6.3,widthScale:1.02,reachScale:1.03,mass:1.08,radius:3.4},anarion:{heightFt:6.25,widthScale:1.01,reachScale:1.02,mass:1.06,radius:3.38},imrahil:{heightFt:6.28,widthScale:1,reachScale:1.02,mass:1.04,radius:3.38},denethor:{heightFt:6.08,widthScale:.91,reachScale:.99,mass:.94,radius:3.25},beregrond:{heightFt:6.1,widthScale:1.02,reachScale:1.01,mass:1.04,radius:3.55},irolas:{heightFt:6,widthScale:.99,reachScale:1,mass:1,radius:3.35},madril:{heightFt:6.02,widthScale:.93,reachScale:1,mass:.95,radius:3.28},mablung:{heightFt:6,widthScale:.94,reachScale:1,mass:.96,radius:3.28},bard:{heightFt:6.12,widthScale:.94,reachScale:1.02,mass:.97,radius:3.3},theoden:{heightFt:5.95,widthScale:1,reachScale:.99,mass:1,radius:3.35},theodred:{heightFt:6.1,widthScale:1.04,reachScale:1.01,mass:1.06,radius:3.55},hama:{heightFt:6,widthScale:1,reachScale:1,mass:1,radius:3.55},gamling:{heightFt:6,widthScale:1.02,reachScale:1,mass:1.02,radius:3.55},grimbold:{heightFt:6.08,widthScale:1.06,reachScale:1.01,mass:1.08,radius:3.4},wormtongue:{heightFt:5.75,widthScale:.8,reachScale:.94,mass:.8,radius:3},alfrid:{heightFt:5.8,widthScale:.84,reachScale:.95,mass:.84,radius:3.05},billferney:{heightFt:5.92,widthScale:.89,reachScale:.98,mass:.92,radius:3.2},billferny:{heightFt:5.92,widthScale:.89,reachScale:.98,mass:.92,radius:3.2},mouthofsauron:{heightFt:6.42,widthScale:.96,reachScale:1.05,mass:1.06,radius:3.55},elrond:{heightFt:6.25,widthScale:.86,reachScale:1.02,mass:.92,radius:3.18},thranduil:{heightFt:6.32,widthScale:.85,reachScale:1.03,mass:.91,radius:3.18},tauriel:{heightFt:5.95,widthScale:.77,reachScale:.96,mass:.81,radius:3.02},celeborn:{heightFt:6.25,widthScale:.85,reachScale:1.02,mass:.9,radius:3.55},celebrimbor:{heightFt:6.18,widthScale:.93,reachScale:1.01,mass:.98,radius:3.26},rumil:{heightFt:6.1,widthScale:.88,reachScale:1,mass:.92,radius:3.18},lindir:{heightFt:6.02,widthScale:.8,reachScale:.98,mass:.85,radius:3.08},thorin:{heightFt:5.18,widthScale:1.24,reachScale:.92,mass:1.25,radius:3.5},thorinoakenshield:{heightFt:5.18,widthScale:1.24,reachScale:.92,mass:1.25,radius:3.5},dainii:{heightFt:5.08,widthScale:1.36,reachScale:.91,mass:1.36,radius:3.58},dainironfoot:{heightFt:5.08,widthScale:1.36,reachScale:.91,mass:1.36,radius:3.58},dwalin:{heightFt:5.15,widthScale:1.38,reachScale:.93,mass:1.38,radius:3.58},kili:{heightFt:5.12,widthScale:1.12,reachScale:.91,mass:1.14,radius:3.38},fili:{heightFt:5,widthScale:1.2,reachScale:.9,mass:1.2,radius:3.55},bofur:{heightFt:5,widthScale:1.22,reachScale:.9,mass:1.22,radius:3.45},bifur:{heightFt:5,widthScale:1.26,reachScale:.9,mass:1.26,radius:3.55},bombur:{heightFt:5,widthScale:1.48,reachScale:.9,mass:1.52,radius:3.65},gloin:{heightFt:5,widthScale:1.32,reachScale:.9,mass:1.32,radius:3.55},oin:{heightFt:4.98,widthScale:1.24,reachScale:.89,mass:1.24,radius:3.45},ori:{heightFt:4.92,widthScale:1.14,reachScale:.88,mass:1.14,radius:3.38},dori:{heightFt:5,widthScale:1.24,reachScale:.9,mass:1.24,radius:3.55},nori:{heightFt:5,widthScale:1.2,reachScale:.9,mass:1.2,radius:3.55},duriniv:{heightFt:5.08,widthScale:1.34,reachScale:.91,mass:1.34,radius:3.55},bilbo:{heightFt:4.02,widthScale:.82,reachScale:.77,mass:.76,radius:2.78},rosie:{heightFt:3.92,widthScale:.76,reachScale:.75,mass:.7,radius:2.72},rosiecotton:{heightFt:3.92,widthScale:.76,reachScale:.75,mass:.7,radius:2.72},smeagol:{heightFt:3.88,widthScale:.68,reachScale:.79,mass:.66,radius:2.7},deagol:{heightFt:3.98,widthScale:.78,reachScale:.76,mass:.72,radius:2.75},bolg:{heightFt:6.62,widthScale:1.24,reachScale:1.07,mass:1.34,radius:3.6},lurtz:{heightFt:6.85,widthScale:1.34,reachScale:1.12,mass:1.42,radius:3.7},ugluk:{heightFt:6.12,widthScale:1.16,reachScale:1.02,mass:1.22,radius:3.48},gothmog:{heightFt:5.92,widthScale:1.2,reachScale:.99,mass:1.22,radius:3.6},gorbag:{heightFt:5.88,widthScale:1.04,reachScale:1,mass:1.08,radius:3.38},shagrat:{heightFt:6.12,widthScale:1.18,reachScale:1.03,mass:1.24,radius:3.6},grishnakh:{heightFt:5.62,widthScale:.98,reachScale:1.09,mass:1.02,radius:3.32},torchorc:{heightFt:6.18,widthScale:1.16,reachScale:1.03,mass:1.24,radius:3.5},snaga:{heightFt:5.68,widthScale:.95,reachScale:.98,mass:.96,radius:3.28}};for(let i of Object.keys(ss))for(let e of ss[i].players){let t=e.name.toLowerCase(),n=t.replace(/[^a-z0-9_]+/g,"");e.race&&(Br[t]=e.race),e.build&&(Do[t]=e.build,Do[n]=e.build)}function Sv(i="man",e=!1,t=null){if(t&&typeof t=="object")return{heightFt:t.heightFt||6,widthScale:t.widthScale||1,reachScale:t.reachScale||1,mass:t.mass||1,radius:e?H.GOALIE_R:t.radius||H.SKATER_R};let n=String(i||"man").toLowerCase().trim();return n==="hobbit"?{heightFt:4,widthScale:.8,reachScale:.77,mass:.74,radius:e?H.GOALIE_R:2.75}:n==="dwarf"?{heightFt:5,widthScale:1.26,reachScale:.9,mass:1.26,radius:e?H.GOALIE_R:3.5}:n==="elf"?{heightFt:6.08,widthScale:.82,reachScale:.99,mass:.88,radius:e?H.GOALIE_R:3.1}:n==="orc"||n==="uruk"?{heightFt:6.25,widthScale:1.14,reachScale:1.04,mass:1.2,radius:e?H.GOALIE_R:3.5}:n==="wizard"||n==="maia"?{heightFt:6.35,widthScale:.96,reachScale:1.04,mass:1.04,radius:e?H.GOALIE_R:3.35}:{heightFt:6,widthScale:.98,reachScale:1,mass:1,radius:e?H.GOALIE_R:3.35}}function wv(i){let e=String(i||"").toLowerCase().trim();return e==="g"||e==="goalie"||e==="goaltender"?{role:"G",posLabel:"Goalie",isCaptain:!1}:e==="c"||e==="captain"||e==="center"||e==="centre"?{role:"C",posLabel:"Captain",isCaptain:!0}:e==="d"||e==="def"||e==="defender"||e==="defense"?{role:"D",posLabel:"Defender",isCaptain:!1}:{role:"F",posLabel:"Forward",isCaptain:!1}}function Tv(i,e,t=null){let n=j(Number(i)||82,40,99);return e?{overall:n,reflexes:j(Number(t&&t.reflexes)||n,40,99),positioning:j(Number(t&&t.positioning)||n,40,99),reboundCtrl:j(Number(t&&t.reboundCtrl)||n,40,99)}:{overall:n,skating:j(Number(t&&t.skating)||n,40,99),shooting:j(Number(t&&t.shooting)||n,40,99),passing:j(Number(t&&t.passing)||n,40,99),defense:j(Number(t&&t.defense)||n,40,99),iq:j(Number(t&&t.iq)||n,40,99)}}function ns(i,e="blue"){if(typeof i=="string"){let p=i.toLowerCase().trim();if(zn[p])return ns(zn[p],e);let x=ss[p]||ss[e],b=rt[x.id]||rt.blue;return{teamId:x.id,name:x.name,short:b.short||x.id.toUpperCase(),coach:"",logoUrl:b.logoUrl||null,palette:b,players:x.players.map(g=>({player_id:(g.player_id||g.name).toLowerCase().replace(/[^a-z0-9]+/g,""),name:g.name,role:g.role,position:g.role==="C"?"captain":g.role==="F"?"forward":g.role==="D"?"defender":"goalie",isCaptain:!!g.isCaptain,num:g.num||10,race:g.race||"man",overall:g.overall||85,model:g.model||Yh[g.name.toLowerCase()]||null,title:g.title||`${g.role} (${g.overall||85} OVR)`,build:{...g.build},ratings:{...g.ratings}}))}}let t=String(i.team_id||i.teamId||i.id||e).toLowerCase().trim(),n=zn[t]||null,s=i.name;!s&&i.team_name&&(i.home&&i.home!=="Misty Mountains"&&!String(i.team_name).startsWith(i.home)?s=`${i.home} ${i.team_name}`:s=i.team_name);let r=String(s||n&&n.name||t.toUpperCase()).trim(),a=String(i.short||i.abbreviation||i.abbrev||n&&n.short||r.split(/\s+/).map(p=>p[0]).join("").slice(0,3)||t.slice(0,3)).toUpperCase(),o=String(i.coach||n&&n.coach||"").trim(),l=i.colors||{},c=l.primary||l.hex||i.color_1||n&&n.color_1||null,u=i.logo||i.logoUrl||l.logo||i.palette&&i.palette.logoUrl||n&&n.logoUrl||null,h;if(c||u||!rt[t]){let p=i.palette||rt[t]||{};h=ko(t,{label:r,short:a,primary:c||p.hex||"#2563eb",secondary:l.secondary||l.trim||p.secondaryHex||null,goalie:l.goalie||p.goalieHex||null,helmet:l.helmet||p.helmet||null,pants:l.pants||p.pants||null,textHex:l.text||l.textHex||p.textHex||null,logoUrl:u})}else h=rt[t];let d=[i.captain,i.forward,i.defender,i.goalie].filter(Boolean),f;Array.isArray(i.players||i.roster)&&(i.players||i.roster).length>0?f=i.players||i.roster:d.length>0?f=d:n?f=n.players:f=ss[e].players;let m=f.slice(0,4).map((p,x)=>{let b=wv(p.role||p.position),g=String(p.name||p.player_name||p.player_id||`Player ${x+1}`).trim(),S=String(p.player_id||p.id||g).toLowerCase().replace(/[^a-z0-9_]+/g,""),w=b.role==="G",A=j(Number(p.rating??p.overall??(p.ratings&&p.ratings.overall)??84),40,99),L=String(p.race||Br[S]||Br[g.toLowerCase()]||"man").toLowerCase().trim(),v=p.model||Yh[S]||Yh[g.toLowerCase()]||null,M=p.build||Do[S]||Do[g.toLowerCase()]||null,P=Sv(L,w,M);return{player_id:S,name:g,role:b.role,position:String(p.position||b.posLabel.toLowerCase()),isCaptain:p.isCaptain!==void 0?!!p.isCaptain:b.isCaptain,num:p.num||(w?30:(x+1)*9),race:L,overall:A,model:v,title:p.title||`${b.posLabel} (${L[0].toUpperCase()+L.slice(1)} \u2022 ${A} OVR)`,build:P,ratings:Tv(A,w,p.ratings)}}),y=["C","F","D","G"],_=new Set;for(let p of m)_.has(p.role)?p.role=null:_.add(p.role);for(let p of y)if(!_.has(p)){let x=m.find(b=>!b.role);x&&(x.role=p,x.isGoalie=p==="G",p==="C"&&(x.isCaptain=!0),_.add(p))}if(!m.some(p=>p.isCaptain)){let p=m.find(x=>x.role==="C")||m[0];p&&(p.isCaptain=!0)}return{teamId:t,name:r,short:a,coach:o,logoUrl:u,palette:h,players:m}}function Cf(i={}){let e=i.away||i.awayTeam||i.away_team||i.left||"red",t=i.home||i.homeTeam||i.home_team||i.right||"blue",n=ns(e,"red"),s=ns(t,"blue"),r=i.rules||{},a=!!(r.periodDurationSec||i.periodDurationSec),o=j(Number(r.periodDurationSec||i.periodDurationSec||1200),30,1200),l=!a||o>=900?20:1,c=j(Number(r.clockRate||i.clockRate||l),.25,30),u=j(Number(r.periods||i.periods||3),1,5),h=r.overtime!==void 0?!!r.overtime:!0,d=j(Number(r.overtimeDurationSec||o),30,1200);return{gameId:i.gameId||i.game_id||`mehl-${Date.now()}`,meta:i.meta||{},away:n,home:s,rules:{regulationPeriods:u,periodDurationSec:o,clockRate:c,overtimeEnabled:h,overtimeDurationSec:d}}}function No(i){let e=Math.max(0,Math.ceil(i-1e-4)),t=String(Math.floor(e/60)).padStart(2,"0"),n=String(Math.floor(e%60)).padStart(2,"0");return`${t}:${n}`}function qs(i,e=3){if(i<=e)return i===1?"1ST PERIOD":i===2?"2ND PERIOD":i===3?"3RD PERIOD":`PERIOD ${i}`;let t=i-e;return t===1?"OVERTIME":`${t}OT`}function Hr(i,e=3){if(i<=e)return`P${i}`;let t=i-e;return t===1?"OT":`${t}OT`}function Pf(i,e){let t=i.puck,n=i.players.filter(x=>x.team===e),s=t.assistTeam===e&&Array.isArray(t.assistChain)?[...t.assistChain]:[],r=null;if(t.lastShooterId&&(r=n.find(x=>x.id===t.lastShooterId)||null),!r&&s.length>0){let x=s[s.length-1];r=n.find(b=>b.id===x)||null}!r&&t.lastPasserId&&(r=n.find(x=>x.id===t.lastPasserId)||null),r||(r=n.find(x=>x.role==="C")||n[0]);let a=s.filter(x=>x!==r.id).map(x=>n.find(b=>b.id===x)).filter(Boolean),o=[];a.length>=1&&o.push(a[a.length-1]),a.length>=2&&o.push(a[a.length-2]);let l=zt(r);l.goals++,l.points++,o.forEach((x,b)=>{let g=zt(x);g.assists++,g.points++,b===0?g.primaryAssists++:g.secondaryAssists++});let c=i.period||1,u=i.gameRules&&i.gameRules.regulationPeriods||3,h=Hr(c,u),d=No(i.clock);i.currentPeriodGoals&&i.currentPeriodGoals[e]++;let f=i.matchup?i.matchup[e]:e,m=i.teamNames?i.teamNames[e]:e.toUpperCase(),y=o.map(x=>x.name),_=y.length>0?y.join(", "):"unassisted",p={goalNumber:(i.goalEvents?i.goalEvents.length:0)+1,period:c,periodCode:h,periodLabel:qs(c,u),clock:d,clockSeconds:Math.round(i.clock*10)/10,teamSide:e,teamId:f,teamName:m,scorer:{id:r.id,player_id:r.player_id||r.name.toLowerCase(),name:r.name,role:r.role},assists:o.map(x=>({id:x.id,player_id:x.player_id||x.name.toLowerCase(),name:x.name,role:x.role})),unassisted:o.length===0,scoreAfter:{away:i.score.left,home:i.score.right},summaryText:`${h} ${d} \u2014 ${m}: ${r.name} (${_})`};return Array.isArray(i.goalEvents)||(i.goalEvents=[]),i.goalEvents.push(p),t.assistChain=[],t.assistTeam=null,p}function Ev(i,e){let t=i.gameMeta||{},n=e.teams.away,s=e.teams.home,r=i.teamCoaches&&i.teamCoaches.left||t.awayCoach||"",a=i.teamCoaches&&i.teamCoaches.right||t.homeCoach||"",o=[];o.push("========================================================================"),o.push("MIDDLE-EARTH HOCKEY LEAGUE (MEHL) \u2014 OFFICIAL GAME LOG"),t.season?o.push(`Season: ${t.season}${t.seriesBanner?` | ${t.seriesBanner}`:""}`):t.seriesBanner&&o.push(t.seriesBanner),o.push(`Matchup: ${n.name} (Away) at ${s.name} (Home Ice)`),(r||a)&&o.push(`Coaches: ${n.name} \u2014 ${r||"N/A"} | ${s.name} \u2014 ${a||"N/A"}`),o.push("========================================================================"),o.push("");let l=d=>e.playerStats.filter(f=>f.side===d).map(f=>`  - ${f.name} (${f.position.toUpperCase()}, ${f.race}, ${f.rating} OVR)`).join(`
`);o.push(`${n.name.toUpperCase()} STARTING LINEUP:`),o.push(l("away")),o.push(""),o.push(`${s.name.toUpperCase()} STARTING LINEUP:`),o.push(l("home")),o.push("");let c=Array.isArray(i.chronologicalLogs)&&i.chronologicalLogs.length>0?i.chronologicalLogs:Array.isArray(i.logs)?[...i.logs].reverse().map(d=>`[${d.timeStr}] ${d.text}`):[];if(c.length>0){o.push("------------------------------------------------------------------------"),o.push("PLAY-BY-PLAY BROADCAST FEED"),o.push("------------------------------------------------------------------------");for(let d of c)o.push(d);o.push("")}o.push("------------------------------------------------------------------------"),o.push(`FINAL SCORE (${e.finalStatus}): ${n.name} ${n.goals} \u2014 ${s.name} ${s.goals}`),o.push("------------------------------------------------------------------------");let u=n.periodBreakdown||[];if(u.length>0&&o.push("Period Splits: "+u.map((d,f)=>`${d.period} (${n.name} ${d.goals} - ${s.name} ${s.periodBreakdown[f].goals})`).join(" | ")),o.push(`Team Totals: SOG (${n.name} ${n.shotsOnGoal}, ${s.name} ${s.shotsOnGoal}) | Hits (${n.name} ${n.hits}, ${s.name} ${s.hits}) | Takeaways (${n.name} ${n.takeaways}, ${s.name} ${s.takeaways})`),o.push(""),o.push("SCORING SUMMARY:"),!e.scoringSummary||e.scoringSummary.length===0)o.push("  (No goals scored)");else for(let d of e.scoringSummary){let f=d.assists.length>0?`Assists: ${d.assists.map(y=>y.name).join(", ")}`:"Unassisted",m=d.isOTWinner?" [OT WINNER]":d.isGWG?" [GWG]":"";o.push(`  ${d.periodCode} ${d.clock} \u2014 ${d.teamName}: ${d.scorer.name} (${f}) -> ${d.scoreAfter.away}-${d.scoreAfter.home}${m}`)}o.push("");let h=(d,f)=>{o.push(`${f.toUpperCase()} BOX SCORE:`);for(let m of e.playerStats.filter(y=>y.side===d))m.role==="G"?o.push(`  [G] ${m.name}: ${m.saves} SV / ${m.shots_against} SA, ${m.goals_against} GA, SV% ${(m.save_pct??1).toFixed(3)}${m.shutout?" (SHUTOUT)":""}`):o.push(`  [${m.role}] ${m.name}: ${m.goals} G, ${m.assists} A, ${m.points} PTS, ${m.shots_taken} SOG, ${m.hits} HIT, ${m.takeaways} TK`);o.push("")};if(h("away",n.name),h("home",s.name),e.threeStars&&e.threeStars.length>0){o.push("THREE STARS OF THE GAME:");for(let d of e.threeStars)o.push(`  #${d.rank} Star: ${d.name} (${d.team_name}) \u2014 ${d.statLine}`)}return o.join(`
`)+`
`}function If(i){let e=i.gameRules&&i.gameRules.regulationPeriods||3,t=i.score.left,n=i.score.right,s=t>n?"away":n>t?"home":"tie",r=(i.period||1)>e,a=Math.max(0,(i.period||1)-e),o=i.matchup?i.matchup.left:"away",l=i.matchup?i.matchup.right:"home",c=i.teamNames?i.teamNames.left:"AWAY",u=i.teamNames?i.teamNames.right:"HOME",h=s==="away"?o:s==="home"?l:null,d=s==="away"?l:s==="home"?o:null,f=Array.isArray(i.goalEvents)?i.goalEvents:[],m=null;if(s!=="tie"){let v=s==="away"?"left":"right",M=s==="away"?n:t,P=f.filter(U=>U.teamSide===v);m=P[M]||P[P.length-1]||null}let y=f.map(v=>({...v,isGWG:!!(m&&m.goalNumber===v.goalNumber),isOTWinner:!!(r&&m&&m.goalNumber===v.goalNumber&&v.period>e)})),_=s!=="tie"&&Math.min(t,n)===0,p=i.players.map(v=>{let M=zt(v),P=at(v.team)?"away":"home",U=at(v.team)?n:t,N=at(v.team)?t:n,D=!!(v.isGoalie&&N>U&&U===0),I=v.isGoalie&&M.shotsAgainst>0?Number((M.saves/M.shotsAgainst).toFixed(3)):v.isGoalie?1:null,F=v.player_id||v.name.toLowerCase().replace(/[^a-z0-9]+/g,""),$=M.turnovers||0,G=v.isGoalie?M.shotsAgainst:0;return{player_id:F,sim_id:v.id,name:v.name,player_name:v.name,team_id:v.teamId,team_name:at(v.team)?c:u,side:P,position:v.position||(v.role==="C"?"captain":v.role==="F"?"forward":v.role==="D"?"defender":"goalie"),role:v.role,race:v.race||"man",rating:v.overall||v.ratings.overall||85,goals:M.goals,assists:M.assists,primary_assists:M.primaryAssists,secondary_assists:M.secondaryAssists,points:M.points,shots_taken:M.shots,hits:M.hits,takeaways:M.takeaways,turnovers:$,num_scoring_opportunities:v.isGoalie?0:M.shots+$,num_failed_scoring_opportunities:v.isGoalie?0:$,saves:v.isGoalie?M.saves:0,shots_seen:G,shots_against:G,goals_against:v.isGoalie?M.goalsAgainst:0,save_pct:I,shutout:D?1:0,is_gwg:!!(m&&m.scorer.id===v.id)}}),b=p.map(v=>{let M=0;return v.role==="G"?M=v.saves*1.6-v.goals_against*1.4+(v.shutout?8:0)+(v.side===s?3:0):M=v.goals*4.5+v.assists*2.8+v.shots_taken*.35+v.hits*.4+v.takeaways*.35+(v.is_gwg?3:0),{...v,starScore:M}}).sort((v,M)=>M.starScore-v.starScore).slice(0,3).map((v,M)=>({rank:M+1,player_id:v.player_id,name:v.name,team_id:v.team_id,team_name:v.team_name,role:v.role,statLine:v.role==="G"?`${v.saves} SV / ${v.shots_seen} SA (${Math.round((v.save_pct||0)*100)}%)${v.shutout?" \u2022 SO":""}`:`${v.goals} G, ${v.assists} A (${v.points} PTS), ${v.shots_taken} SOG`})),g=Array.isArray(i.periodHistory)?i.periodHistory:[],S=p.find(v=>v.side==="away"&&v.role==="G"),w=p.find(v=>v.side==="home"&&v.role==="G"),A=r?a===1?"FINAL/OT":`FINAL/${a}OT`:"FINAL",L={schemaVersion:"1.1",gameId:i.gameId||`mehl-${Date.now()}`,meta:i.gameMeta||{},completedAt:new Date().toISOString(),finalStatus:A,regulationPeriods:e,periodDurationSec:i.gameRules&&i.gameRules.periodDurationSec||180,wentToOvertime:r,went_overtime:r,overtimePeriods:a,score_away:t,score_home:n,winner:s,winnerTeamId:h,loserTeamId:d,otLossTeamId:r?d:null,isShutout:_,gameWinningGoal:m?{player_id:m.scorer.player_id,name:m.scorer.name,team_id:m.teamId,period:m.periodCode,clock:m.clock}:null,teams:{away:{team_id:o,name:c,goals:t,goalsAgainst:n,shotsOnGoal:i.stats.sog.left,saves:S?S.saves:0,passes:i.stats.passes.left,takeaways:i.stats.steals.left,hits:i.stats.hits.left,periodBreakdown:g.map(v=>({period:v.periodCode,goals:v.goals.left,shots:v.shots.left}))},home:{team_id:l,name:u,goals:n,goalsAgainst:t,shotsOnGoal:i.stats.sog.right,saves:w?w.saves:0,passes:i.stats.passes.right,takeaways:i.stats.steals.right,hits:i.stats.hits.right,periodBreakdown:g.map(v=>({period:v.periodCode,goals:v.goals.right,shots:v.shots.right}))}},scoringSummary:y,playerStats:p,threeStars:b};return L.log_text=Ev(i,L),L}var s1={bounders_at_arrows:{gameId:"mehl-s1-r1-w1",meta:{season:"MEHL Playoffs",seriesBanner:"Western Conference R1 \u2022 Bounders @ Arrows"},rules:{periods:3,periodDurationSec:1200,clockRate:20,overtime:!0},away:zn.buckland,home:zn.rivendell},breakers_at_riders:{gameId:"mehl-s1-r1-e1",meta:{season:"MEHL Playoffs",seriesBanner:"Eastern Conference R1 \u2022 Breakers @ Riders"},rules:{periods:3,periodDurationSec:1200,clockRate:20,overtime:!0},away:zn.ironhills,home:zn.rohan},miners_at_breakers:{gameId:"mehl-s1-finals",meta:{season:"MEHL Finals",seriesBanner:"MEHL Cup Final \u2022 Moria Miners vs Iron Hills Breakers"},rules:{periods:3,periodDurationSec:1200,clockRate:20,overtime:!0},away:zn.ironhills,home:zn.moria}};var Oo={};function Lf(i){return String(i||"").replace(/:root\s*\{/,":host {").replace(/\bbody\s*\{/,".hsim-shell {")}var Ks=null;async function Av(){if(Ks)return Ks;if(typeof globalThis<"u"&&globalThis.__HOCKEY_SIM_INLINE_CSS__)return Ks=Lf(globalThis.__HOCKEY_SIM_INLINE_CSS__),Ks;try{if(typeof Oo<"u"&&Oo.url&&/^https?:|^file:/i.test(Oo.url)){let i=new URL("./style.css",Oo.url).href,e=await fetch(i);if(e.ok)return Ks=Lf(await e.text()),Ks}}catch{}return":host { display: block; color: #f8fafc; background: #0f172a; }"}async function Rv(i,e={}){e.logosMap&&jr(e.logosMap);let t=typeof e.onGameComplete=="function"?e.onGameComplete:null,n=i.shadowRoot||i.attachShadow({mode:"open"}),s=await Av();n.innerHTML=`
    <style>
      ${s}
      :host {
        display: block;
        width: 100%;
      }
      .hsim-shell {
        padding: 14px;
        background: var(--bg, #0f172a);
        color: var(--text, #f8fafc);
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        user-select: none;
        border-radius: 12px;
      }
      .hsim-shell .container {
        max-width: 100%;
      }
      .modal-backdrop {
        position: fixed;
      }
    </style>
    <div class="hsim-shell">
      <div class="container">
        <header class="card">
          <div class="scoreboard-grid">
            <div class="team-side left">
              <div style="display:flex; align-items:center; gap:10px">
                <img id="crestLeft" class="team-crest-sm" alt="Away Crest" />
                <div>
                  <div class="team-title-row">
                    <span id="dotLeft" class="team-dot" style="background:#dc2626"></span>
                    <span id="labelTeamLeft" class="game-team-label">AWAY</span>
                    <span class="venue-tag">AWAY</span>
                  </div>
                  <div id="rosterSubLeft" class="roster-sub">Loading lineup...</div>
                  <div class="sog-text">SOG: <strong id="sogLeft" style="color:#f8fafc">0</strong></div>
                </div>
              </div>
              <div id="scoreLeft" class="score-num">0</div>
            </div>

            <div class="clock-box">
              <div id="mehlSeriesBanner" class="venue-tag hidden" style="margin-bottom:3px; background:rgba(56,189,248,0.16); color:#bae6fd"></div>
              <div id="periodBadge" class="period-badge">1ST PERIOD</div>
              <div id="clockDisplay" class="clock-time">20:00</div>
              <div id="phaseDisplay" class="status-pill">CENTER FACEOFF</div>
              <div id="periodSplits" class="period-splits-line"></div>
            </div>

            <div class="team-side right">
              <div id="scoreRight" class="score-num">0</div>
              <div style="display:flex; align-items:center; gap:10px; justify-content:flex-end">
                <div style="text-align:right">
                  <div class="team-title-row" style="justify-content:flex-end">
                    <span class="venue-tag" style="background:rgba(251,191,36,0.16); color:#fde68a">HOME</span>
                    <span id="labelTeamRight" class="game-team-label">HOME</span>
                    <span id="dotRight" class="team-dot" style="background:#2563eb"></span>
                  </div>
                  <div id="rosterSubRight" class="roster-sub">Loading lineup...</div>
                  <div class="sog-text">SOG: <strong id="sogRight" style="color:#f8fafc">0</strong></div>
                </div>
                <img id="crestRight" class="team-crest-sm" alt="Home Crest" />
              </div>
            </div>
          </div>

          <div class="control-strip">
            <div class="control-group">
              <button id="btnPlayPause" class="btn-primary">Pause</button>
              <div class="speed-group" title="Camera &amp; Render Mode">
                <button data-view="broadcast" class="view-btn active">3D Broadcast</button>
                <button data-view="action" class="view-btn">3D Action</button>
                <button data-view="orbit" class="view-btn">3D Free Cam</button>
                <button data-view="2d" class="view-btn">2D Classic</button>
              </div>
              <div class="speed-group" title="Simulation Speed">
                <button data-speed="0.5" class="speed-btn">0.5x</button>
                <button data-speed="1" class="speed-btn active">1x</button>
                <button data-speed="2" class="speed-btn">2x</button>
                <button data-speed="4" class="speed-btn">4x</button>
              </div>
              <button id="btnSimToEnd" title="Simulate remaining periods immediately to Final Box Score">Sim to Final</button>
              <button id="btnShowBoxScore" class="btn-success hidden">Box Score &amp; Log</button>
              <select id="qualitySelect" title="3D Graphics Preset">
                <option value="ultra">GFX: Ultra</option>
                <option value="high" selected>GFX: High</option>
                <option value="balanced">GFX: Balanced</option>
                <option value="performance">GFX: Fast</option>
              </select>
              <button id="btnSound" title="Toggle Arena &amp; Ice Sound Effects">Sound: On</button>
              <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer">
                <input id="chkOverlay" type="checkbox" checked />
                <span>AI Brain Overlay</span>
              </label>
            </div>

            <div class="control-group">
              <span style="color:#94a3b8">
                Passes: <strong id="passesStat" style="color:#f8fafc">0 - 0</strong>
                &nbsp;&bull;&nbsp;
                Takeaways: <strong id="stealsStat" style="color:#f8fafc">0 - 0</strong>
                &nbsp;&bull;&nbsp;
                Hits: <strong id="hitsStat" style="color:#f8fafc">0 - 0</strong>
              </span>
            </div>
          </div>
        </header>

        <section class="card card-pad">
          <div id="canvasWrap" class="rink-wrap">
            <div id="threeMount" class="three-mount"></div>
            <canvas id="rinkCanvas" class="hidden-view"></canvas>
            <div id="camHintBadge" class="cam-hint-badge hidden-view">Drag to rotate 360\xB0 &bull; Scroll to zoom &bull; Right-drag to pan</div>
          </div>
          <div class="rink-footer">
            <span>Click any player on the ice to inspect live AI decisions &amp; stats &bull; Home Team logo painted at Center Ice</span>
            <span id="faceoffSpotLabel">Faceoff Spot: Center Ice</span>
          </div>
        </section>

        <section class="bottom-grid">
          <div class="card card-pad">
            <div class="inspector-head">
              <div style="display:flex; align-items:center; gap:10px">
                <span id="selBadge" class="role-badge" style="background:#2563eb">C</span>
                <div>
                  <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap">
                    <strong id="selNameLabel" style="font-size:0.95rem">Captain</strong>
                    <span id="selRoleSubtitle" style="font-size:0.78rem; color:#94a3b8">\u2014 Captain</span>
                  </div>
                  <div id="selActionText" style="font-size:0.78rem; color:#94a3b8; margin-top:3px">State: Evaluating ice...</div>
                </div>
              </div>
              <div id="rosterPills" class="pills"></div>
            </div>

            <div class="utility-box">
              <div style="display:flex; justify-content:space-between">
                <h2 style="font-size:0.8rem; margin:0; font-weight:600">Live Utility AI Scores (Puck-Carrier Decision Engine)</h2>
                <span id="selPossessionTag" style="color:#94a3b8">Off-Puck</span>
              </div>
              <div class="utility-bars">
                <div>
                  <div style="display:flex; justify-content:space-between">
                    <span style="color:#94a3b8">Shoot Utility</span>
                    <strong id="valUtilShoot">0</strong>
                  </div>
                  <div class="bar-track"><div id="barUtilShoot" class="bar-fill" style="width:0%; background:#ef4444"></div></div>
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between">
                    <span style="color:#94a3b8">Best Pass Utility</span>
                    <strong id="valUtilPass">0</strong>
                  </div>
                  <div class="bar-track"><div id="barUtilPass" class="bar-fill" style="width:0%; background:#10b981"></div></div>
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between">
                    <span style="color:#94a3b8">Skate / Carry</span>
                    <strong id="valUtilCarry">0</strong>
                  </div>
                  <div class="bar-track"><div id="barUtilCarry" class="bar-fill" style="width:0%; background:#3b82f6"></div></div>
                </div>
              </div>
            </div>
          </div>

          <div class="card card-pad">
            <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:8px; margin-bottom:8px; border-bottom:1px solid #334155">
              <strong style="font-size:0.9rem">Emergent Play-by-Play Feed</strong>
            </div>
            <div id="pbpFeed" class="pbp-feed"></div>
          </div>
        </section>
      </div>

      <div id="boxScoreModal" class="modal-backdrop hidden">
        <div class="modal-card">
          <div class="boxscore-header">
            <div style="display:flex; align-items:center; gap:10px">
              <img id="boxCrestAway" class="team-crest-lg" style="width:52px; height:52px" alt="Away Crest" />
              <div>
                <div class="venue-tag">AWAY</div>
                <div id="boxNameAway" style="font-weight:900; font-size:1.05rem; margin-top:2px">AWAY</div>
                <div id="boxSogAway" style="font-size:0.76rem; color:#94a3b8">SOG: 0</div>
              </div>
            </div>

            <div style="text-align:center">
              <div id="boxFinalBadge" class="period-badge" style="font-size:0.82rem">FINAL</div>
              <div id="boxFinalScore" style="font-size:2.1rem; font-weight:900; font-family:monospace">0 - 0</div>
              <div id="boxGwgNote" style="font-size:0.74rem; color:#94a3b8; margin-top:2px"></div>
            </div>

            <div style="display:flex; align-items:center; gap:10px; justify-content:flex-end; text-align:right">
              <div>
                <div class="venue-tag" style="background:rgba(251,191,36,0.16); color:#fde68a">HOME</div>
                <div id="boxNameHome" style="font-weight:900; font-size:1.05rem; margin-top:2px">HOME</div>
                <div id="boxSogHome" style="font-size:0.76rem; color:#94a3b8">SOG: 0</div>
              </div>
              <img id="boxCrestHome" class="team-crest-lg" style="width:52px; height:52px" alt="Home Crest" />
            </div>
          </div>

          <div id="boxStarsStrip" class="stars-strip"></div>

          <div style="margin-top:10px">
            <strong style="font-size:0.82rem; color:#cbd5e1">Period-by-Period Summary</strong>
            <table id="boxPeriodTable" class="box-table"></table>
          </div>

          <div style="margin-top:14px">
            <strong style="font-size:0.82rem; color:#cbd5e1">Scoring Summary (Goals &amp; Assists)</strong>
            <div id="boxScoringList" style="margin-top:6px; font-size:0.79rem; color:#cbd5e1; max-height:145px; overflow-y:auto"></div>
          </div>

          <div class="drawer-grid" style="margin-top:14px">
            <div>
              <strong id="boxRosterTitleAway" style="font-size:0.82rem; color:#cbd5e1">Away Box Score</strong>
              <table id="boxPlayersAway" class="box-table"></table>
            </div>
            <div>
              <strong id="boxRosterTitleHome" style="font-size:0.82rem; color:#cbd5e1">Home Box Score</strong>
              <table id="boxPlayersHome" class="box-table"></table>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-top:18px; padding-top:12px; border-top:1px solid #334155">
            <div style="display:flex; flex-wrap:wrap; gap:8px">
              <button id="btnCopyNotebookLog" class="btn-primary">Copy Log for NotebookLM</button>
              <span id="copyResultStatus" style="font-size:0.75rem; color:#10b981; align-self:center"></span>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px">
              <button id="btnCloseBoxModal" class="btn-success">Close Box Score</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;let r=k=>n.getElementById(k),a=new Jr,o=new Map;for(let k of qh)o.set(k,ns(k,"blue"));for(let k of ru)o.set(k,ns(k,k));let l=null,c=!1,u=!0,h={sfx:a,paused:!0,simSpeed:1,showOverlay:!0,gameId:"mehl-embed",gameMeta:{},gameRules:{regulationPeriods:3,periodDurationSec:1200,clockRate:20,overtimeEnabled:!0,overtimeDurationSec:1200},period:1,isOvertime:!1,clockRate:20,clock:1200,phase:"faceoff",phaseTimer:.95,pendingFinalAfterGoal:!1,statusText:"READY FOR PUCK DROP",statusTeam:null,nextFaceoffDot:kt.center,matchup:{left:"buckland",right:"rivendell"},teamNames:{left:"Buckland Bounders",right:"Rivendell Arrows"},teamCoaches:{left:"",right:""},score:{left:0,right:0},stats:{sog:{left:0,right:0},passes:{left:0,right:0},steals:{left:0,right:0},hits:{left:0,right:0}},currentPeriodGoals:{left:0,right:0},currentPeriodShots:{left:0,right:0},periodHistory:[],goalEvents:[],chronologicalLogs:[],selectedId:"L1",players:[],puck:{x:100,y:50,vx:0,vy:0,owner:null,isShot:!1,isSlapshot:!1,assistChain:[],assistTeam:null,trail:[]},logs:[]};function d(k){if(o.has(k))return o.get(k);let B=ns(k,"blue");return o.set(B.teamId,B),B}function f(k,B,Y,de){let me=Y.build?{...Y.build}:{heightFt:6,widthScale:1,reachScale:1,mass:1,radius:H.SKATER_R},ge={id:`${k==="left"?"L":"R"}${de+1}`,player_id:Y.player_id||Y.name.toLowerCase().replace(/[^a-z0-9]+/g,""),team:k,teamId:B.teamId||B.id,name:Y.name,model:Y.model||null,role:Y.role,position:Y.position||Y.role,race:Y.race||"man",overall:Y.overall||85,title:Y.title||`${Y.role} (${Y.overall||85} OVR)`,isCaptain:!!Y.isCaptain,num:Y.num||10,isGoalie:Y.role==="G",build:me,r:Y.role==="G"?H.GOALIE_R:me.radius||H.SKATER_R,x:100,y:50,vx:0,vy:0,facing:k==="left"?0:Math.PI,targetX:100,targetY:50,ratings:{...Y.ratings},thinkTimer:.2,pickupCooldown:0,checkCooldown:0,hitCooldown:0,hitAnimTimer:0,knockdownTimer:0,holdTimer:0,slapWindupTimer:0,slapWindupTotal:.45,slapFollowTimer:0,saveType:null,saveTimer:0,saveSide:1,routeTimer:0,routeBiasX:0,routeBiasY:0,driveStyle:.5,justReceivedTimer:0,lastFromId:null,lastFromTimer:0,aiTag:"FACEOFF",aiDetail:"",debugScores:{shoot:0,pass:0,carry:0,passOptions:[]}};return zt(ge),ge}function m(){let k=d(h.matchup.left),B=d(h.matchup.right),Y=rt[h.matchup.left]||rt.red,de=rt[h.matchup.right]||rt.blue;r("dotLeft").style.background=Y.dotHex,r("dotRight").style.background=de.dotHex,r("crestLeft").src=$n(h.matchup.left,Y,k.logoUrl),r("crestRight").src=$n(h.matchup.right,de,B.logoUrl),Ln(h.matchup.left,Y,k.logoUrl),Ln(h.matchup.right,de,B.logoUrl),r("labelTeamLeft").textContent=h.teamNames.left,r("labelTeamRight").textContent=h.teamNames.right,r("rosterSubLeft").textContent=h.players.filter(ge=>ge.team==="left").map(ge=>ge.name).join(" \u2022 "),r("rosterSubRight").textContent=h.players.filter(ge=>ge.team==="right").map(ge=>ge.name).join(" \u2022 ");let me=h.gameMeta&&h.gameMeta.seriesBanner?String(h.gameMeta.seriesBanner):"";r("mehlSeriesBanner").textContent=me,r("mehlSeriesBanner").classList.toggle("hidden",!me)}Zr(()=>{c||m()});function y(k=kt.center){h.nextFaceoffDot=k;let B=k.x,Y=k.y,de=Y<50?1:-1,me=k===kt.center&&Math.random()<.45?-1:1,ge=()=>(Math.random()-.5)*3.2,J=()=>(Math.random()-.5)*3.2,oe;B<60?oe={left:{C:[B-5.2,Y],D:[B-13+ge(),Y+de*12+J()],F:[B-2.5+ge(),Y+de*17+J()],G:[H.GOAL_LEFT_X+3.6,50]},right:{C:[B+5.2,Y],F:[B+5+ge(),Y+de*17+J()],D:[B+26+ge(),Y+de*9+J()],G:[H.GOAL_RIGHT_X-3.8,50]}}:B>140?oe={left:{C:[B-5.2,Y],F:[B-5+ge(),Y+de*17+J()],D:[B-26+ge(),Y+de*9+J()],G:[H.GOAL_LEFT_X+3.8,50]},right:{C:[B+5.2,Y],D:[B+13+ge(),Y+de*12+J()],F:[B+2.5+ge(),Y+de*17+J()],G:[H.GOAL_RIGHT_X-3.6,50]}}:oe={left:{C:[94.5,50],F:[83+ge(),50-me*22+J()],D:[66+ge(),50+me*12+J()],G:[H.GOAL_LEFT_X+3.8,50]},right:{C:[105.5,50],F:[117+ge(),50+me*22+J()],D:[134+ge(),50-me*12+J()],G:[H.GOAL_RIGHT_X-3.8,50]}};for(let C of h.players){let[Ae,re]=oe[C.team][C.role];C.x=Ae,C.y=re,C.targetX=Ae,C.targetY=re,C.vx=0,C.vy=0,C.facing=C.team==="left"?0:Math.PI,C.pickupCooldown=0,C.checkCooldown=0,C.hitCooldown=0,C.hitAnimTimer=0,C.knockdownTimer=0,C.holdTimer=0,C.slapWindupTimer=0,C.slapFollowTimer=0,C.saveType=null,C.saveTimer=0,C.aiTag="FACEOFF",C.aiDetail=`Lined up at ${k.name}`}Object.assign(h.puck,{x:B,y:Y,vx:0,vy:0,owner:null,isShot:!1,isSlapshot:!1,sogCountedForShot:!1,beatGoalieId:null,passTargetId:null,assistChain:[],assistTeam:null,trail:[]}),h.phase="faceoff",h.phaseTimer=.95,h.statusText=k===kt.center?"CENTER FACEOFF":"ZONE FACEOFF",h.statusTeam=null,r("faceoffSpotLabel").textContent=`Faceoff Spot: ${k.name}`}function _(k,B=null,Y=!1){let de=`${Hr(h.period,h.gameRules.regulationPeriods)} ${No(h.clock)}`,me="#94a3b8";if(B){let ge=at(B)?h.matchup.left:h.matchup.right;me=rt[ge]&&rt[ge].dotHex||"#94a3b8"}(Y||h.chronologicalLogs.length<240)&&h.chronologicalLogs.push(`[${de}] ${k}`),h.logs.unshift({timeStr:de,text:k,dotColor:me,isHighlight:Y}),h.logs.length>60&&h.logs.pop(),r("pbpFeed").innerHTML=h.logs.map(ge=>`
      <div class="pbp-row ${ge.isHighlight?"highlight":""}">
        <span style="font-family:monospace; color:#94a3b8; white-space:nowrap">${ge.timeStr}</span>
        <span style="width:8px; height:8px; border-radius:999px; background:${ge.dotColor}; border:1px solid rgba(255,255,255,0.25); margin-top:5px; flex-shrink:0"></span>
        <span>${ge.text}</span>
      </div>
    `).join("")}function p(){let k=h.gameRules.regulationPeriods||3;h.periodHistory.push({period:h.period,periodCode:Hr(h.period,k),goals:{...h.currentPeriodGoals},shots:{...h.currentPeriodShots}}),h.currentPeriodGoals={left:0,right:0},h.currentPeriodShots={left:0,right:0}}function x(k){if(!k)return;let B=rt[k.teams.away.team_id]||rt.red,Y=rt[k.teams.home.team_id]||rt.blue,de=d(k.teams.away.team_id),me=d(k.teams.home.team_id);r("boxCrestAway").src=$n(k.teams.away.team_id,B,de.logoUrl),r("boxCrestHome").src=$n(k.teams.home.team_id,Y,me.logoUrl),r("boxNameAway").textContent=k.teams.away.name,r("boxNameHome").textContent=k.teams.home.name,r("boxSogAway").textContent=`SOG: ${k.teams.away.shotsOnGoal} \u2022 Hits: ${k.teams.away.hits}`,r("boxSogHome").textContent=`SOG: ${k.teams.home.shotsOnGoal} \u2022 Hits: ${k.teams.home.hits}`,r("boxFinalBadge").textContent=k.finalStatus,r("boxFinalScore").textContent=`${k.teams.away.goals} - ${k.teams.home.goals}`,r("boxGwgNote").textContent=k.gameWinningGoal?`GWG: ${k.gameWinningGoal.name} (${k.gameWinningGoal.period} ${k.gameWinningGoal.clock})`:"",r("boxStarsStrip").innerHTML=(k.threeStars||[]).map(C=>`
      <div class="star-card">
        <div style="color:#fbbf24; font-weight:800; font-size:0.72rem">${"\u2605".repeat(4-C.rank)} ${C.rank===1?"1ST":C.rank===2?"2ND":"3RD"} STAR</div>
        <div style="font-weight:800; margin-top:2px">${C.name} <span style="color:#94a3b8; font-weight:500">(${C.team_name})</span></div>
        <div style="color:#94a3b8; margin-top:2px">${C.statLine}</div>
      </div>
    `).join("");let ge=k.teams.away.periodBreakdown||[];r("boxPeriodTable").innerHTML=`
      <thead>
        <tr>
          <th>Team</th>
          ${ge.map(C=>`<th>${C.period}</th>`).join("")}
          <th>Total</th>
          <th>SOG</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${k.teams.away.name}</strong></td>
          ${k.teams.away.periodBreakdown.map(C=>`<td>${C.goals} <span style="color:#64748b">(${C.shots})</span></td>`).join("")}
          <td><strong>${k.teams.away.goals}</strong></td>
          <td>${k.teams.away.shotsOnGoal}</td>
        </tr>
        <tr>
          <td><strong>${k.teams.home.name}</strong></td>
          ${k.teams.home.periodBreakdown.map(C=>`<td>${C.goals} <span style="color:#64748b">(${C.shots})</span></td>`).join("")}
          <td><strong>${k.teams.home.goals}</strong></td>
          <td>${k.teams.home.shotsOnGoal}</td>
        </tr>
      </tbody>
    `;let J=r("boxScoringList");!k.scoringSummary||k.scoringSummary.length===0?J.innerHTML='<div style="color:#94a3b8; padding:6px 0">Scoreless game.</div>':J.innerHTML=k.scoringSummary.map(C=>{let Ae=C.assists.length>0?C.assists.map(be=>be.name).join(", "):"unassisted",re=C.isOTWinner?'<span class="venue-tag" style="background:rgba(239,68,68,0.22); color:#fca5a5">OTW</span>':C.isGWG?'<span class="venue-tag" style="background:rgba(251,191,36,0.2); color:#fde68a">GWG</span>':"";return`
          <div style="padding:4px 0; border-bottom:1px solid rgba(51,65,85,0.45); display:flex; justify-content:space-between; gap:8px">
            <span><strong style="font-family:monospace; color:#94a3b8">${C.periodCode} ${C.clock}</strong> \u2014 <strong>${C.teamName}</strong>: <strong>${C.scorer.name}</strong> <span style="color:#94a3b8">(${Ae})</span> ${re}</span>
            <span style="font-family:monospace; color:#cbd5e1">${C.scoreAfter.away}-${C.scoreAfter.home}</span>
          </div>
        `}).join("");let oe=(C,Ae,re,be)=>{r(Ae).textContent=`${be} \u2014 Skaters & Goalie`;let _e=k.playerStats.filter(R=>R.side===C),Be=_e.filter(R=>R.role!=="G"),Ee=_e.filter(R=>R.role==="G");r(re).innerHTML=`
        <thead>
          <tr><th>Skater</th><th>Pos</th><th>G</th><th>A</th><th>PTS</th><th>SOG</th><th>HIT</th></tr>
        </thead>
        <tbody>
          ${Be.map(R=>`
            <tr>
              <td><strong>${R.name}</strong></td>
              <td>${R.role}</td>
              <td>${R.goals}</td>
              <td>${R.assists}</td>
              <td><strong>${R.points}</strong></td>
              <td>${R.shots_taken}</td>
              <td>${R.hits}</td>
            </tr>
          `).join("")}
          ${Ee.map(R=>`
            <tr style="background:rgba(15,23,42,0.45)">
              <td><strong>${R.name}</strong> <span style="color:#94a3b8">(G)</span></td>
              <td colspan="6" style="text-align:right; color:#cbd5e1">
                <strong>${R.saves} SV</strong> / ${R.shots_seen} SA &bull; ${R.goals_against} GA &bull; SV% ${(R.save_pct??1).toFixed(3)}${R.shutout?" &bull; SO":""}
              </td>
            </tr>
          `).join("")}
        </tbody>
      `};oe("away","boxRosterTitleAway","boxPlayersAway",k.teams.away.name),oe("home","boxRosterTitleHome","boxPlayersHome",k.teams.home.name),r("copyResultStatus").textContent="",r("boxScoreModal").classList.remove("hidden")}function b(){h.phase="final";let k=h.gameRules.regulationPeriods||3,B=Math.max(0,h.period-k);if(h.statusText=B>0?B===1?"FINAL / OT":`FINAL / ${B}OT`:"FINAL",r("btnSimToEnd").classList.add("hidden"),r("btnShowBoxScore").classList.remove("hidden"),l=If(h),_(`${h.statusText}! Final Score: ${h.teamNames.left} ${h.score.left} \u2014 ${h.teamNames.right} ${h.score.right}.`,null,!0),U(!0),x(l),t)try{t(l)}catch(Y){console.error("onGameComplete callback error:",Y)}}function g(k){h.score[k]++,h.phase="goal",h.phaseTimer=2.4,h.sfx&&h.sfx.goalHorn();let B=Pf(h,k),Y=h.teamNames[k],de=B.assists.length>0?`Assists: ${B.assists.map(me=>me.name).join(", ")}`:"Unassisted";h.isOvertime?(h.pendingFinalAfterGoal=!0,h.statusText=`OT WINNER! ${B.scorer.name.toUpperCase()}`,h.statusTeam=k,p(),_(`OVERTIME WINNER! ${B.scorer.name} (${de}) wins it for ${Y}! (${h.score.left}-${h.score.right})`,k,!0)):(h.statusText=`GOAL! ${B.scorer.name.toUpperCase()}`,h.statusTeam=k,_(`GOAL! ${B.scorer.name} scores for ${Y} (${de})! (${h.score.left}-${h.score.right})`,k,!0))}function S(){p();let k=h.gameRules.regulationPeriods||3;if(h.period<k){let B=qs(h.period,k);h.phase="intermission",h.phaseTimer=2.2,h.statusText=`END OF ${B}`,h.statusTeam=null,_(`Horn sounds \u2014 End of ${B}! Score: ${h.teamNames.left} ${h.score.left}, ${h.teamNames.right} ${h.score.right}.`,null,!0)}else h.score.left===h.score.right&&h.gameRules.overtimeEnabled?(h.phase="intermission",h.phaseTimer=2.4,h.statusText="HEADING TO OVERTIME",h.statusTeam=null,_(`Tied ${h.score.left}-${h.score.right} after ${qs(h.period,k)} \u2014 sudden-death Overtime coming up!`,null,!0)):(h.sfx&&h.sfx.goalHorn(),b())}function w(){let k=h.gameRules.regulationPeriods||3;h.period++,h.isOvertime=h.period>k,h.clock=h.isOvertime?h.gameRules.overtimeDurationSec:h.gameRules.periodDurationSec,_(`${qs(h.period,k)} underway at Center Ice!`,null,!0),y(kt.center)}function A(){if(h.phase==="final")return;let k=h.sfx;h.sfx=null,h.paused=!1,r("btnPlayPause").textContent="Pause";let B=0,Y=3600*40;for(;h.phase!=="final"&&B<Y;){if(h.phase==="intermission")w();else if(h.phase==="goal"&&h.pendingFinalAfterGoal){h.pendingFinalAfterGoal=!1,h.sfx=k,b();return}else $r(h,1/60,{onLog:_,onGoal:g,setupFaceoff:y,onPeriodEnd:S,onIntermissionEnd:w,onGoalCelebrationEnd:b});B++}h.sfx=k,U(!0)}function L(){let k=r("rosterPills");k.innerHTML=h.players.map(B=>{let Y=rt[B.teamId]||rt.blue,de=Y.pillBorder&&Y.pillBorder!=="transparent"?`1px solid ${Y.pillBorder}`:"none";return`<button data-pid="${B.id}" class="pill-btn ${B.id===h.selectedId?"active":""}" style="background:${Y.hex}; color:${Y.textHex}; border:${de}">${B.name} (${B.role}\u2022${B.overall})</button>`}).join(""),k.querySelectorAll("button").forEach(B=>{B.addEventListener("click",()=>{h.selectedId=B.dataset.pid,L(),v(),U(!0)})})}function v(){let k=h.players.find(de=>de.id===h.selectedId)||h.players[0];if(!k)return;let B=rt[k.teamId]||rt.blue,Y=r("selBadge");Y.style.background=B.hex,Y.style.color=B.textHex,Y.textContent=k.role,r("selNameLabel").textContent=k.name,r("selRoleSubtitle").textContent=`\u2014 ${k.title}`}let M={};function P(k,B){let Y=String(B);if(M[k]===Y)return;M[k]=Y;let de=r(k);de&&(de.textContent=Y)}function U(k=!1){if(k)for(let ge of Object.keys(M))delete M[ge];P("scoreLeft",h.score.left),P("scoreRight",h.score.right),P("sogLeft",h.stats.sog.left),P("sogRight",h.stats.sog.right),P("passesStat",`${h.stats.passes.left} - ${h.stats.passes.right}`),P("stealsStat",`${h.stats.steals.left} - ${h.stats.steals.right}`),P("hitsStat",`${h.stats.hits.left} - ${h.stats.hits.right}`),P("clockDisplay",No(h.clock));let B=h.gameRules.regulationPeriods||3;P("periodBadge",h.phase==="final"?h.statusText:qs(h.period,B));let Y=h.periodHistory.map(ge=>`${ge.periodCode}: ${ge.goals.left}-${ge.goals.right}`);h.phase!=="final"&&Y.push(`${Hr(h.period,B)}: ${h.currentPeriodGoals.left}-${h.currentPeriodGoals.right}`),P("periodSplits",Y.join("  \u2022  "));let de=h.phase==="play"?"3v3 LIVE":h.phase==="whistle"?"PUCK FROZEN":h.statusText;P("phaseDisplay",de);let me=h.players.find(ge=>ge.id===h.selectedId);if(me){let ge=zt(me),J=me.isGoalie?` \u2022 [${ge.saves} SV / ${ge.shotsAgainst} SA]`:` \u2022 [${ge.goals}G ${ge.assists}A ${ge.shots}SOG]`;P("selActionText",`[${me.aiTag}] ${me.aiDetail}${J}`);let oe=h.puck.owner===me;P("selPossessionTag",oe?me.isGoalie?"COVERING PUCK":"HAS PUCK (Evaluating)":me.isGoalie?"In Crease":"Off-Puck Role");let C=me.debugScores||{shoot:0,pass:0,carry:0};P("valUtilShoot",C.shoot),P("valUtilPass",C.pass),P("valUtilCarry",C.carry),r("barUtilShoot").style.width=`${C.shoot}%`,r("barUtilPass").style.width=`${C.pass}%`,r("barUtilCarry").style.width=`${C.carry}%`}}let N=r("rinkCanvas"),D=N.getContext("2d"),I=r("threeMount"),F=r("camHintBadge"),$="broadcast",G=null;try{G=new Lo(I,{modelLoader:e.modelLoader})}catch(k){console.warn("3D WebGL renderer unavailable; activating 2D Classic view:",k),$="2d",I.classList.add("hidden-view"),N.classList.remove("hidden-view"),n.querySelectorAll(".view-btn").forEach(B=>B.classList.toggle("active",B.dataset.view==="2d"))}function ae(){let k=r("canvasWrap");if(!k)return;let B=k.getBoundingClientRect();if(B.width<10)return;let Y=window.devicePixelRatio||1;N.width=Math.max(320,Math.floor(B.width*Y)),N.height=Math.max(160,Math.floor(B.height*Y)),G&&G.resize()}let ce=new ResizeObserver(ae);ce.observe(r("canvasWrap")),r("btnPlayPause").onclick=k=>{h.paused=!h.paused,k.target.textContent=h.paused?"Resume":"Pause",a.ensureContext()},n.querySelectorAll(".view-btn").forEach(k=>{k.onclick=()=>{let B=k.dataset.view;B!=="2d"&&!G||($=B,n.querySelectorAll(".view-btn").forEach(Y=>Y.classList.toggle("active",Y===k)),$==="2d"?(I.classList.add("hidden-view"),F.classList.add("hidden-view"),N.classList.remove("hidden-view"),ae()):(N.classList.add("hidden-view"),I.classList.remove("hidden-view"),F.classList.toggle("hidden-view",$!=="orbit"),G.setCameraMode($),G.resize()))}}),n.querySelectorAll(".speed-btn").forEach(k=>{k.onclick=()=>{h.simSpeed=Number(k.dataset.speed),n.querySelectorAll(".speed-btn").forEach(B=>B.classList.toggle("active",B===k))}}),r("btnSimToEnd").onclick=A,r("btnShowBoxScore").onclick=()=>{l&&x(l)},r("qualitySelect").onchange=k=>{G&&G.setQualityPreset(k.target.value)},r("btnSound").onclick=()=>{a.setEnabled(!a.enabled),r("btnSound").textContent=a.enabled?"Sound: On":"Sound: Off"},r("chkOverlay").onchange=k=>{h.showOverlay=k.target.checked},r("btnCloseBoxModal").onclick=()=>{r("boxScoreModal").classList.add("hidden")},r("btnCopyNotebookLog").onclick=async()=>{if(!(!l||!l.log_text))try{await navigator.clipboard.writeText(l.log_text),r("copyResultStatus").textContent="Copied Broadcast Log for NotebookLM!"}catch{r("copyResultStatus").textContent="Use Copy Log button in toolbar above."}};let fe=null;I.addEventListener("pointerdown",k=>{fe={x:k.clientX,y:k.clientY},a.ensureContext()}),I.addEventListener("pointerup",k=>{if(!fe||!G||$==="2d")return;let B=Math.hypot(k.clientX-fe.x,k.clientY-fe.y);if(fe=null,B>5)return;let Y=G.pickPlayerAtClientPos(k.clientX,k.clientY,h);Y&&(h.selectedId=Y.id,L(),v(),U(!0))}),N.addEventListener("click",k=>{let B=N.getBoundingClientRect(),Y=window.devicePixelRatio||1,de=(k.clientX-B.left)*Y,me=(k.clientY-B.top)*Y,{scale:ge,ox:J,oy:oe}=$o(N),C=(de-J)/ge,Ae=(me-oe)/ge,re=null,be=12;for(let _e of h.players){let Be=Math.hypot(_e.x-C,_e.y-Ae);Be<be&&(be=Be,re=_e)}re&&(h.selectedId=re.id,L(),v(),U(!0))});function Ie(k){let B=Cf(k);o.set(B.away.teamId,B.away),o.set(B.home.teamId,B.home),h.gameId=B.gameId,h.gameMeta=B.meta||{},h.gameRules=B.rules,h.teamCoaches={left:B.away.coach||"",right:B.home.coach||""},h.matchup.left=B.away.teamId,h.matchup.right=B.home.teamId,h.teamNames.left=B.away.name,h.teamNames.right=B.home.name,h.players=[...B.away.players.map((de,me)=>f("left",B.away,de,me)),...B.home.players.map((de,me)=>f("right",B.home,de,me))],h.selectedId="L1",h.score={left:0,right:0},h.stats={sog:{left:0,right:0},passes:{left:0,right:0},steals:{left:0,right:0},hits:{left:0,right:0}},h.period=1,h.isOvertime=!1,h.pendingFinalAfterGoal=!1,h.clockRate=B.rules.clockRate,h.clock=B.rules.periodDurationSec,h.currentPeriodGoals={left:0,right:0},h.currentPeriodShots={left:0,right:0},h.periodHistory=[],h.goalEvents=[],h.chronologicalLogs=[],h.logs=[],l=null,r("boxScoreModal").classList.add("hidden"),r("btnShowBoxScore").classList.add("hidden"),r("btnSimToEnd").classList.remove("hidden"),r("btnPlayPause").textContent="Pause",h.paused=!1,y(kt.center),m(),L(),v(),ae(),U(!0);let Y=h.gameMeta&&h.gameMeta.seriesBanner?`[${h.gameMeta.seriesBanner}] `:"";_(`${Y}GAME ON! ${B.away.name} (Away) at ${B.home.name} (Home Ice) \u2014 1st Period of ${B.rules.regulationPeriods}!`,null,!0),a.ensureContext()}e.initialMatchup?Ie(e.initialMatchup):(h.players=[...d("buckland").players.map((k,B)=>f("left",d("buckland"),k,B)),...d("rivendell").players.map((k,B)=>f("right",d("rivendell"),k,B))],y(kt.center),m(),L(),v(),ae(),U(!0));let Qe=performance.now(),ee=0;function ue(k){if(c)return;let B=Math.min(.05,(k-Qe)/1e3);if(Qe=k,!u){a.updateSkating({...h,paused:!0},B),requestAnimationFrame(ue);return}if(!h.paused&&h.phase!=="final"){let Y=B*h.simSpeed,de=Math.max(1,Math.ceil(h.simSpeed));for(let me=0;me<de;me++)$r(h,Y/de,{onLog:_,onGoal:g,setupFaceoff:y,onPeriodEnd:S,onIntermissionEnd:w,onGoalCelebrationEnd:b})}a.updateSkating(h,B),$==="2d"||!G?du(N,D,h):G.render(h,B),ee+=B,ee>.1&&(ee=0,U()),requestAnimationFrame(ue)}return requestAnimationFrame(ue),{state:h,renderer3d:G,startMatchup:Ie,simToFinal:A,registerLogos:jr,getLastResult:()=>l,setVisible:k=>{u=!!k,u?ae():h.paused=!0},destroy:()=>{c=!0,ce.disconnect(),G&&typeof G.dispose=="function"&&G.dispose()}}}typeof window<"u"&&(window.HockeySimulatorWidget={mountHockeySimulatorWidget:Rv,registerTeamLogoOverrides:jr});})();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
