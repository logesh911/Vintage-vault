import { Link } from 'react-router-dom'
import { Package, MessageCircle, TrendingUp, PlusCircle } from 'lucide-react'
export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('vv-user') || 'null')
  return <section className="section-wrap page-section"><div className="page-intro"><div className="eyebrow">YOUR SPACE</div><h1>Seller <em>studio.</em></h1><p>Welcome{user?.name ? `, ${user.name}` : ''}. Your marketplace workspace starts here.</p></div><div className="dashboard-grid"><div className="dashboard-stat"><Package/><span>Active listings</span><b>—</b></div><div className="dashboard-stat"><MessageCircle/><span>Unread messages</span><b>—</b></div><div className="dashboard-stat"><TrendingUp/><span>Sales this month</span><b>—</b></div></div><div className="dashboard-panel"><h2>Make room for a new story.</h2><p>Product listing management will connect to the authenticated seller API in the next implementation milestone.</p><button className="button button-primary"><PlusCircle size={17}/> Add a product (API setup pending)</button><Link className="text-link" to="/messages">Open messages</Link></div></section>
}
