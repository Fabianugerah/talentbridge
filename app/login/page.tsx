'use client';
import { useState } from 'react';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Mail, LockKeyhole, UserRound } from 'lucide-react';

export default function LoginPage() {
  const [mode,setMode] = useState<'signin'|'signup'>('signin');
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    const result = mode === 'signup'
      ? await authClient.signUp.email({name,email,password,callbackURL:'/dashboard'})
      : await authClient.signIn.email({email,password,callbackURL:'/dashboard'});
    setBusy(false);
    if(result.error) setError(result.error.message || 'Authentication failed.');
    else window.location.href='/dashboard';
  }
  async function google() {
    setError('');
    const result = await authClient.signIn.social({provider:'google',callbackURL:'/dashboard'});
    if(result.error) setError(result.error.message || 'Google sign-in is not configured yet.');
  }
  return <main className="login-layout" style={{minHeight:'100vh',display:'grid',gridTemplateColumns:'1fr 1fr',background:'#f7f9fc'}}>
    <section className="login-brand-panel" style={{background:'#142d4e',color:'white',padding:'clamp(32px,7vw,90px)',display:'flex',flexDirection:'column',justifyContent:'space-between'}}>
      <Link href="/" className="brand" style={{color:'white'}}><span className="brand-mark">TB</span><span>Talent<span className="brand-teal">Bridge</span><small>CAREER DISCOVERY PLATFORM</small></span></Link>
      <div style={{maxWidth:520}}><span className="eyebrow" style={{color:'#79d5c8'}}>YOUR CAREER, WITH CLARITY</span><h1 style={{fontFamily:'Manrope',fontSize:'clamp(36px,5vw,58px)',lineHeight:1.1,margin:'18px 0'}}>Discover what you can do. Explore where you can grow.</h1><p style={{color:'#c4d1df',fontSize:17,lineHeight:1.8}}>Understand your competencies through work-inspired simulations and build a development path grounded in evidence.</p></div>
      <p style={{color:'#9fb0c3',fontSize:12}}>TalentBridge · Discover your potential. Build your future.</p>
    </section>
    <section style={{display:'grid',placeItems:'center',padding:28}}><div className="panel" style={{width:'min(100%,460px)',padding:'clamp(25px,4vw,42px)'}}>
      <Link href="/" className="text-link" style={{display:'inline-flex',alignItems:'center',gap:7,marginBottom:25}}><ArrowLeft size={14}/> Back to home</Link>
      <span className="eyebrow">WELCOME TO TALENTBRIDGE</span><h2 style={{fontFamily:'Manrope',fontSize:29,margin:'9px 0'}}>{mode==='signin'?'Welcome back':'Create your account'}</h2><p className="muted">{mode==='signin'?'Sign in to continue your career exploration.':'Start mapping your competencies and career interests.'}</p>
      <button className="btn-secondary" style={{width:'100%',justifyContent:'center',marginTop:22}} onClick={google}><span style={{fontWeight:800,fontSize:16}}>G</span> Continue with Google</button>
      <div style={{display:'flex',alignItems:'center',gap:12,margin:'22px 0',color:'#97a3b2',fontSize:12}}><span style={{height:1,background:'#e7ebf0',flex:1}}/>OR CONTINUE WITH EMAIL<span style={{height:1,background:'#e7ebf0',flex:1}}/></div>
      <form onSubmit={submit} style={{display:'grid',gap:14}}>
        {mode==='signup'&&<div className="form-field"><label>Full name</label><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></div>}
        <div className="form-field"><label>Email address</label><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></div>
        <div className="form-field"><label>Password</label><input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></div>
        {error&&<div className="notice" role="alert">{error}</div>}
        <button className="btn-primary" disabled={busy} style={{width:'100%',justifyContent:'center',marginTop:5}}>{busy?'Please wait...':mode==='signin'?'Sign in':'Create account'} <ArrowRight size={15}/></button>
      </form>
      <p style={{textAlign:'center',fontSize:13,color:'#66758a',marginTop:22}}>{mode==='signin'?"Don't have an account? ":'Already have an account? '}<button className="text-link" onClick={()=>{setMode(mode==='signin'?'signup':'signin');setError('')}}>{mode==='signin'?'Create one':'Sign in'}</button></p>
      <p style={{fontSize:11,color:'#98a3b2',textAlign:'center',marginTop:20}}>By continuing, you agree to use assessment results as career exploration guidance, not as a hiring decision.</p>
    </div></section>
  </main>;
}
