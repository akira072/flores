import {notFound} from 'next/navigation';
import {phrases} from '@/data/flowers';
export default function TypographyInspector(){if(process.env.NODE_ENV==='production')notFound();return <main className="inspector"><h1>Typography inspector</h1><p>32 phrases — native-speaker review pending</p>{phrases.map(([code,name,phrase])=><article key={code}><small>{name} · {code}</small><p lang={code} dir="auto">{phrase}</p></article>)}</main>}
