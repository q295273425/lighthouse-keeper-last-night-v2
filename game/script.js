"use strict";
/* 灯塔守夜人的最后一夜：点按冒险的状态机与解谜链。
   解谜链：读日志（得钥匙）-> 钥匙开箱（得蜡烛）-> 点亮蜡烛（得火种）-> 点亮大灯（通关）。
      顺序错了只会得到一句提示，不会卡死。 */
	  function $(id){return document.getElementById(id);}
	  var state={logRead:false,hasKey:false,boxOpen:false,hasCandle:false,candleLit:false,lampLit:false,won:false,selected:null,clicks:0,startedAt:0,mono:0,sound:true};
	  var audioCtx=null;
	  function tone(freq,dur,type,vol,when){
	    if(!state.sound)return;
		  try{
		      audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
			      var o=audioCtx.createOscillator(),g=audioCtx.createGain();
				      o.type=type||"sine";o.frequency.value=freq;
					      g.gain.setValueAtTime(vol||0.06,audioCtx.currentTime+(when||0));
						      g.gain.exponentialRampToValueAtTime(0.0001,audioCtx.currentTime+(when||0)+dur);
							      o.connect(g);g.connect(audioCtx.destination);
								      o.start(audioCtx.currentTime+(when||0));o.stop(audioCtx.currentTime+(when||0)+dur);
									    }catch(e){/* 无音效也不影响游戏 */}
										}
										function blip(kind){
										  if(kind==="page"){tone(420,0.12,"triangle",0.05);tone(640,0.1,"triangle",0.04,0.07);}
										    else if(kind==="locked"){tone(140,0.18,"square",0.05);}
											  else if(kind==="open"){tone(520,0.12,"triangle",0.06);tone(780,0.16,"triangle",0.05,0.09);}
											    else if(kind==="flame"){tone(880,0.1,"sine",0.05);tone(1174,0.22,"sine",0.05,0.08);}
												  else if(kind==="win"){[523,659,784,1046].forEach(function(f,i){tone(f,0.35,"triangle",0.06,i*0.13);});}
												    else{tone(330,0.09,"sine",0.04);}
													}
													function say(text,speaker){ $("sayText").textContent=text; if(speaker){$("speaker").textContent=speaker;} }
													function mark(id){ $(id).classList.add("done"); }
													function shake(el){ el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
													var MONO=[
													  "四十年了，每一晚，我都替这盏灯守着海。灯塔要交出去了，可我的心，还留在这儿。",
													    "渔船还在海上。灯必须亮起来，他们才找得到回家的路。",
														  "我年轻时也怕黑。后来才明白：守夜人不是不怕黑，是学会了把光点起来。"
														  ];
														  function onLog(){
														    if(state.won)return; state.clicks++; blip("page");
															  $("logModal").hidden=false;
															    if(!state.logRead){
																    state.logRead=true; mark("st-log");
																	    state.hasKey=true; $("item-key").hidden=false; mark("st-key");
																		    say("你在日志封皮的夹层里摸到一把冰凉的黄铜钥匙。合上日志，钥匙已经进了物品栏。");
																			  }
																			  }
																			  function onBox(){
																			    if(state.won)return; state.clicks++;
																				  if(state.boxOpen){ say("箱子空了，只剩一张纸条：‘火，是守夜人最后的本事。’"); return; }
																				    if(!state.hasKey){ shake($("hs-box")); blip("locked"); say("黄铜箱上了锁，锁孔是钥匙的形状。钥匙会在哪儿呢？先读读桌上的旧航海日志。"); return; }
																					  state.boxOpen=true; mark("st-box");
																					    state.hasCandle=true; $("item-candle").hidden=false;
																						  var lock=$("boxLock"); if(lock){lock.setAttribute("fill","#c9a86a");}
																						    blip("open");
																							  say("钥匙一转，锁开了。箱子里躺着一支白蜡烛，和一张纸条：‘点亮它，再用它点大灯。’");
																							  }
																							  function onCandle(){
																								  if(state.won||!state.hasCandle)return; state.clicks++;
																								    if(state.candleLit){ say("烛火稳稳地跳着，暖黄的光晕开——这就是火种。"); return; }
																									  state.candleLit=true; mark("st-candle");
																									    $("item-candle").classList.add("lit");
																										  $("scene").classList.add("lit-candle");
																										    blip("flame");
																											  say("火柴划亮了蜡烛。烛火跳了一下，暖黄的光晕开——现在，去点亮头顶的大灯。");
																											  }
																											  function onLamp(){
																											    if(state.won)return; state.clicks++;
																												  if(state.lampLit){ say("大灯亮着，光束正一圈圈扫过海面。"); return; }
																												    if(!state.logRead){ shake($("hs-lamp")); blip("locked"); say("灯熄了，屋里只有黄昏的光。桌上的旧航海日志，也许记得该怎么办。"); return; }
																													  if(!state.candleLit){ shake($("hs-lamp")); blip("locked"); say("大灯的灯芯干透了，点不着。需要火种——先点亮物品栏里的蜡烛。"); return; }
																													    state.lampLit=true; mark("st-lamp");
																														  $("scene").classList.add("lamp-on");
																														    blip("win");
																															  say("烛火凑近灯芯——轰的一声，大灯亮了！");
																															    setTimeout(showWin,1500);
																																}
																																function showWin(){
																																  state.won=true;
																																    var secs=Math.max(1,Math.round((Date.now()-state.startedAt)/1000));
																																	  $("winStats").textContent="用时 "+secs+" 秒 · 点击 "+state.clicks+" 次 · 五步守夜清单全部完成";
																																	    $("winScreen").hidden=false;
																																		}
																																		function onKeeper(){
																																		  if(state.won)return; state.clicks++; blip("talk");
																																		    say(MONO[state.mono%MONO.length]); state.mono++;
																																			}
																																			function selectItem(id){
																																			  if(state.selected===id){ state.selected=null; $(id).classList.remove("selected"); return; }
																																			    state.selected=id;
																																				  ["item-key","item-candle"].forEach(function(x){ $(x).classList.toggle("selected",x===id); });
																																				    say(id==="item-key"?"黄铜钥匙，沉甸甸的，齿口还带着海盐的锈味。":"白蜡烛，灯芯有点潮，但一点就着。");
																																					}
																																					function restart(){
																																					  state.logRead=false;state.hasKey=false;state.boxOpen=false;state.hasCandle=false;
																																					    state.candleLit=false;state.lampLit=false;state.won=false;state.selected=null;state.clicks=0;state.mono=0;
																																						  state.startedAt=Date.now();
																																						    ["st-log","st-key","st-box","st-candle","st-lamp"].forEach(function(x){ $(x).classList.remove("done"); });
																																							  $("item-key").hidden=true;$("item-candle").hidden=true;
																																							    $("item-key").classList.remove("selected","lit");$("item-candle").classList.remove("selected","lit");
																																								  $("scene").classList.remove("lit-candle","lamp-on");
																																								    var lock=$("boxLock"); if(lock){lock.setAttribute("fill","#7a5f22");}
																																									  $("logModal").hidden=true;$("winScreen").hidden=true;
																																									    say("四十年了，每一晚，我都替这盏灯守着海。可今晚，灯熄了。先看看桌上的旧航海日志吧，它记得一切。","阿海 · 守夜人");
																																										}
																																										$("hs-log").addEventListener("click",onLog);
																																										$("hs-box").addEventListener("click",onBox);
																																										$("hs-lamp").addEventListener("click",onLamp);
																																										$("hs-keeper").addEventListener("click",onKeeper);
																																										$("item-key").addEventListener("click",function(){selectItem("item-key");});
																																										$("item-candle").addEventListener("click",onCandle);
																																										$("btnCloseLog").addEventListener("click",function(){ $("logModal").hidden=true; blip("page"); });
																																										$("btnStart").addEventListener("click",function(){ $("titleScreen").hidden=true; state.startedAt=Date.now(); blip("page"); });
																																										$("btnAgain").addEventListener("click",function(){ restart(); $("titleScreen").hidden=true; });
																																										$("btnRestart").addEventListener("click",restart);
																																										$("btnSound").addEventListener("click",function(){ state.sound=!state.sound; this.textContent=state.sound?"音效开":"音效关"; if(state.sound){blip("talk");} });
																																										var tip=$("tooltip");
																																										["hs-log","hs-lamp","hs-box","hs-keeper"].forEach(function(id){
																																										  var el=$(id);
																																										    el.addEventListener("mouseenter",function(){ tip.textContent=el.getAttribute("aria-label"); tip.hidden=false; });
																																											  el.addEventListener("mousemove",function(e){ var r=$("scene").getBoundingClientRect(); tip.style.left=(e.clientX-r.left+12)+"px"; tip.style.top=(e.clientY-r.top+12)+"px"; });
																																											    el.addEventListener("mouseleave",function(){ tip.hidden=true; });
																																												});
																																												document.addEventListener("keydown",function(e){
																																												  if(e.key==="Escape"){ $("logModal").hidden=true; }
																																												    else if(e.key==="1"&&state.hasKey){ selectItem("item-key"); }
																																													  else if(e.key==="2"&&state.hasCandle){ onCandle(); }
																																													    else if(e.key==="r"||e.key==="R"){ restart(); }
																																														});
																																														state.startedAt=Date.now();
																																														