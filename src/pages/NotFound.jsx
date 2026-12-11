import { Link } from 'react-router-dom';
import { Empty } from '../components/ui';

export default function NotFound() {
  return <div className="px-4 py-20"><Empty title="Page not found" hint="That link doesn't lead anywhere." action={<Link to="/" className="btn btn-primary">Go home</Link>} /></div>;
}
