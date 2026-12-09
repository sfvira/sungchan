import './style.css';
import {start} from './app.js';
import {demoApi} from './demo.js';
import {initializeApp} from 'firebase/app';
import {getFirestore,collection,query,where,onSnapshot,setDoc,deleteDoc,doc} from 'firebase/firestore';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'firebase/auth';
import {getStorage,ref,uploadBytes,getDownloadURL} from 'firebase/storage';
const env=import.meta.env;
const config=Object.fromEntries(Object.entries({apiKey:'API_KEY',authDomain:'AUTH_DOMAIN',projectId:'PROJECT_ID',storageBucket:'STORAGE_BUCKET',messagingSenderId:'MESSAGING_SENDER_ID',appId:'APP_ID'}).map(([k,v])=>[k,env['VITE_FIREBASE_'+v]]));
if(!config.apiKey||!config.projectId||!config.appId)start(demoApi());else{
const app=initializeApp(config),db=getFirestore(app),auth=getAuth(app),storage=getStorage(app),col=collection(db,'magazine');
let stop=()=>{},admin=false;
start({demo:false,watch(cb,fail){onAuthStateChanged(auth,user=>{stop();admin=!!user&&user.uid===env.VITE_ADMIN_UID;cb([],admin);stop=onSnapshot(admin?col:query(col,where('published','==',true)),s=>cb(s.docs.map(d=>({...d.data(),id:d.id})),admin),e=>fail(e.message));},e=>fail(e.message))},login:(email,password)=>signInWithEmailAndPassword(auth,email,password),logout:()=>signOut(auth),async save(x){if(!admin)throw Error('Admin only');await setDoc(doc(col,x.id),x)},async remove(id){if(!admin)throw Error('Admin only');await deleteDoc(doc(col,id))},async upload(file){if(!admin)throw Error('Admin only');if(file.size>=10*1024*1024||!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type))throw Error('Choose JPG, PNG, WebP or GIF under 10 MB.');let r=ref(storage,'media/'+crypto.randomUUID());await uploadBytes(r,file,{contentType:file.type});return getDownloadURL(r)}});
}
