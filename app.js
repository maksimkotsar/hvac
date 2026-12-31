const english = document.documentElement.lang === "en-US"
const menu=document.querySelector("nav button")
function closeMenu(){menu.setAttribute("aria-expanded","false")}
document.addEventListener("click",event=>{
 if(menu.contains(event.target))menu.setAttribute("aria-expanded",menu.getAttribute("aria-expanded")!=="true")
 else closeMenu()
 if(event.target.closest(".compare .btn")){
  if(english) form.elements.Issue.value="Comparing estimates"
  else document.querySelector(".choices label:last-child input").checked=true
 }
})
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()})
const form=document.querySelector("form"), tel=form.querySelector("[type=tel]"), email=form.querySelector("[type=email]")
if(english){
 const fields = form.elements
 const first = fields["First name"], zip = fields["ZIP code"]
 const output = form.querySelector("output")
 function validateUS(){
  const contact = fields.Contact.value
  first.setCustomValidity(first.value.trim() ? "" : "Enter your first name.")
  zip.setCustomValidity(/^\d{5}$/.test(zip.value) ? "" : "Enter a 5-digit ZIP code.")
  fields.Contact[0].setCustomValidity(contact ? "" : "Choose how we should contact you.")
  tel.required = contact === "Phone call"
  email.required = contact === "Email"
  const number = tel.value.replace(/[() .-]/g,"")
  tel.setCustomValidity((tel.required || number) && !/^\d{10}$/.test(number) ? "Enter a 10-digit US phone number." : "")
  email.setCustomValidity((email.required || email.value) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? "Enter a valid email address." : "")
  output.textContent = ""
 }
 form.addEventListener("input",validateUS)
 window.addEventListener("pageshow",validateUS)
 validateUS()
 form.onsubmit=async event=>{
  event.preventDefault()
  validateUS()
  if(!form.reportValidity()) return
  const data = new FormData(form)
  if(form.action.startsWith("mailto:")){
   const body = Array.from(data).filter(([,v])=>v).map(([k,v])=>k+": "+v).join("\r\n")
   output.textContent="Add the recipient and send the draft in your email app to complete your request. If it didn’t open, call (602) 555-0148."
   location.href=form.action+"?subject=Phoenix%20HVAC%20estimate&body="+encodeURIComponent(body)
   return
  }
  const button = form.querySelector("button")
  button.disabled=true
  try{
   const response = await fetch(form.action,{method:"POST",body:data})
   if(!response.ok) throw Error()
   location.assign("thank-you.html")
  }catch{
   output.textContent="We couldn’t send your request. Please try again or call (602) 555-0148."
  }finally{button.disabled=false}
 }
}else{
function validate(){
 tel.required=form.elements["Связь"].value==="Телефон"
 email.required=!tel.required
 tel.setCustomValidity(!tel.value||/^(?:7|8)?\d{10}$/.test(tel.value.replace(/[() +\-]/g,""))?"":"Укажите номер с кодом города или оператора")
 form.querySelector("output").textContent=""
}
form.oninput=validate
window.addEventListener("pageshow",validate)
form.onsubmit=e=>{
 e.preventDefault()
 const body=Array.from(new FormData(form),([k,v])=>v?k+": "+v:"").filter(Boolean).join("\r\n")
 form.querySelector("output").textContent="Письмо подготовлено. Если почтовое приложение не открылось, напишите на info@teplo-vozduh.com."
 location.href="mailto:info@teplo-vozduh.com?subject="+encodeURIComponent("Расчёт стоимости выезда")+"&body="+encodeURIComponent(body)
}

}

// Анимация запускается один раз при появлении элемента на экране.
if ("IntersectionObserver" in window && Element.prototype.animate) {
 const motion = matchMedia("(prefers-reduced-motion: no-preference)")
 const targets = document.querySelectorAll(
  ".intro .panel > *, .house, main section:not(.hero) h2, main section:not(.hero) article, .split>img, .compare>*, section .wrap>.bar, #request .lead img, footer .brand, footer address, footer .legal"
 )
 const pending = new Set(targets)
 let reveals
 function watchReveals(){
  reveals?.disconnect()
  const inset = Math.min(140, Math.round(innerHeight * .17))
  reveals = new IntersectionObserver(show, {rootMargin:"0px 0px -" + inset + "px 0px"})
  pending.forEach(el => reveals.observe(el))
 }
 function show(entries, observer){
  if (observer !== reveals) return
  const rows = new Map()
  for (const entry of entries) {
   if (!entry.isIntersecting) continue
   const el = entry.target
   pending.delete(el)
   reveals.unobserve(el)
   el.classList.remove("await-reveal")
   if (!motion.matches || entry.boundingClientRect.top < 0 || el.matches(":focus-within")) continue
   const row = Math.round(entry.boundingClientRect.top)
   const order = rows.get(row) || 0
   rows.set(row, order + 1)
   const heading = el.matches("h2")
   const house = el.matches(".house")
   const animation = el.animate(house ? [
    {opacity:0,scale:1.055}, {opacity:1,scale:1}
   ] : [
    {opacity:0,translate:heading ? "0 16px" : "0 24px"},
    {opacity:1,translate:"0 0"}
   ], {
    duration:house ? 1150 : heading ? 620 : 720, delay:order * 85,
    easing:"cubic-bezier(.18,.76,.22,1)", fill:"backwards"
   })
   const finish = () => animation.finish()
   el.addEventListener("focusin", finish, {once:true})
   animation.onfinish = () => el.removeEventListener("focusin", finish)
  }
 }
 function reset(){
  reveals?.disconnect()
  pending.forEach(el => el.classList.toggle("await-reveal", motion.matches))
  if (motion.matches) watchReveals()
 }
 motion.addEventListener("change", reset)
 window.addEventListener("resize", () => {
  if (motion.matches && pending.size) watchReveals()
 })
 reset()
}
