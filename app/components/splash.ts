/**
 * S0 "the zip": an inline HTML + CSS splash (no JS needed to play) that paints
 * before any bundle loads. It sits position:fixed over the already-rendered
 * page, so it causes no layout shift and never delays the hero's LCP.
 *  first visit in a session: ≤1.6 s  ·  return: ~0.5 s  ·  reduced motion: none
 * A tap anywhere (or Esc) skips it.
 */
export const splashCss = `#sp{position:fixed;inset:0;z-index:90;overflow:hidden;cursor:pointer;animation:sp-x 0s 1.55s forwards}
#sp i{position:absolute;top:0;bottom:0;width:50.4%;overflow:hidden;background:#0b0908 radial-gradient(120% 70% at 30% 10%,#2b2117,#0b0908 70%);animation:1.5s cubic-bezier(.83,0,.17,1) forwards}
#sp .l{left:0;transform-origin:100% 100%;animation-name:sp-l}
#sp .r{right:0;transform-origin:0 100%;animation-name:sp-r}
#sp i:before{content:"";position:absolute;top:0;bottom:0;width:14px;background:linear-gradient(90deg,#050403 0 4px,transparent 4px)}
#sp i:after{content:"";position:absolute;top:0;bottom:0;width:9px;background:repeating-linear-gradient(180deg,#e0b872 0 6px,transparent 6px 12px)}
#sp .l:before{right:0;transform:scaleX(-1)}#sp .l:after{right:0}
#sp .r:before{left:0}#sp .r:after{left:0;background:repeating-linear-gradient(180deg,transparent 0 6px,#c8954a 6px 12px)}
#sp b{position:absolute;top:50%;width:198%;margin-top:-1.6em;text-align:center;font:italic 400 clamp(34px,11vw,88px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.03em;color:#f7f1e7}
#sp b small{display:block;margin-top:.7em;font:600 11px/1 system-ui,sans-serif;letter-spacing:.3em;color:#e0b872}
#sp .l b{left:0}#sp .r b{right:0}
#sp u{position:absolute;left:50%;top:0;width:22px;height:58px;margin-left:-11px;animation:sp-p .85s cubic-bezier(.83,0,.17,1) .12s both}
#sp u:before{content:"";position:absolute;left:1px;right:1px;top:0;height:18px;border-radius:5px;background:#8f6a2c}
#sp u:after{content:"";position:absolute;left:4px;right:4px;top:14px;bottom:0;border-radius:3px 3px 11px 11px;background:#e0b872;box-shadow:inset 0 -14px 0 -10px #8f6a2c}
@keyframes sp-p{from{transform:translateY(-60px)}to{transform:translateY(calc(100vh + 10px))}}
@keyframes sp-l{0%,14%{transform:none}60%{transform:rotate(-4deg)}100%{transform:translateX(-104%) rotate(-7deg)}}
@keyframes sp-r{0%,14%{transform:none}60%{transform:rotate(4deg)}100%{transform:translateX(104%) rotate(7deg)}}
@keyframes sp-x{to{visibility:hidden;pointer-events:none}}
.sp-return #sp{animation-delay:.5s}.sp-return #sp i{animation-duration:.48s}.sp-return #sp u{animation-duration:.32s;animation-delay:0s}
.sp-return #sp b{display:none}
.sp-off #sp,.sp-skip #sp{display:none}
@media (prefers-reduced-motion:reduce){#sp{display:none}}`;

export const splashHtml = `<i class="l"><b>Hinglaj Bags<small>HBX · HUBBALLI</small></b></i><i class="r"><b>Hinglaj Bags<small>HBX · HUBBALLI</small></b></i><u></u><script>(function(s){function k(){document.documentElement.classList.add("sp-skip")}s.addEventListener("click",k);addEventListener("keydown",function(e){if(e.key==="Escape")k()},{once:true})})(document.getElementById("sp"))</script>`;
