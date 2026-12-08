'use client';
import {useAuth} from '../components/auth';
import Login from '../components/login';
import Workspace from '../components/workspace';
export default function Page(){const {user,loading}=useAuth();if(loading)return <main className="min-h-screen grid place-items-center"><p role="status" className="muted">Opening BookSpace…</p></main>;return user?<Workspace/>:<Login/>;}
