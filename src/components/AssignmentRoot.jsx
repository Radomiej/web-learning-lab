import {lazy,Suspense,useEffect,useRef,useState} from 'react';
const Workspace=lazy(()=>import('./AssignmentWorkspace.jsx'));
const Exam = lazy(() => import('./ExamWorkspace.jsx'));
function route() {
  const hash = location.hash.split('?')[0];
  return hash === '#egzamin' || hash === '#zadania' ? hash : '';
}

export default function AssignmentRoot({ appId, children }) {
  const [open, setOpen] = useState(route);
  const previousRoute = useRef(location.hash.startsWith('#/') ? location.hash : '');
  useEffect(() => {
    function change(event) {
      if (route() && event.oldURL) {
        let previous = '';
        try { previous = new URL(event.oldURL).hash; } catch { /* Synthetic navigation. */ }
        if (previous.startsWith('#/')) previousRoute.current = previous;
      } else if (location.hash.startsWith('#/')) previousRoute.current = location.hash;
      setOpen(route());
    }
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  if (!open) return children;
  const Page = open === '#egzamin' ? Exam : Workspace;
  return <Suspense fallback={<p role="status">Wczytywanie…</p>}>
    <Page appId={appId} onBack={() => { location.hash = previousRoute.current; setOpen(''); }} />
  </Suspense>;
}
