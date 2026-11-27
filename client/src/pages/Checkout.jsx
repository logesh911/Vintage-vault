import { useState } from 'react'
import { useCart } from '../context/CartContext'
export default function Checkout() {
  const {items,total} = useCart()
  const [submitted,setSubmitted] = useState(false)
  const [form,setForm] = useState({name:'',phone:'',address:'',city:'',postalCode:'',notes:''})
  const update = e => setForm({...form,[e.target.name]:e.target.value})
  if(!items.length) return <section className="section-wrap page-section"><h1>Your bag is empty.</h1></section>
  if(submitted) return <section className="section-wrap page-section"><div className="empty-state"><h1>Order request received.</h1><p>This starter checkout records a demo order request. Connect the order API and payment provider before accepting real orders.</p></div></section>
  return <section className="section-wrap page-section"><div className="page-intro"><div className="eyebrow">THE NEXT CHAPTER</div><h1>Delivery <em>details.</em></h1></div><form className="checkout-form" onSubmit={e=>{e.preventDefault();setSubmitted(true)}}><div className="form-grid">{[['name','Full name'],['phone','Phone number'],['city','City'],['postalCode','PIN code']].map(([name,label])=><label key={name}>{label}<input required name={name} value={form[name]} onChange={update}/></label>)}<label className="wide-field">Delivery address<textarea required name="address" value={form.address} onChange={update}/></label><label className="wide-field">Note to seller (optional)<textarea name="notes" value={form.notes} onChange={update}/></label></div><div className="checkout-total"><span>Order total</span><b>₹{total.toLocaleString('en-IN')}</b></div><button className="button button-primary" type="submit">Place demo order request</button><p className="small-muted">No payment is collected in this starter version.</p></form></section>
}
