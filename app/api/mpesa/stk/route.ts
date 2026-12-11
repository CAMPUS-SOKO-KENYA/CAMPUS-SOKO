import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
function toBase64(value:string){return Buffer.from(value).toString("base64")}
export async function POST(request:Request){
 try{
  const sb=await createClient();const {data:{user}}=await sb.auth.getUser();if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
  const body=await request.json() as {phone?:string;amount?:number;listingId?:string};
  const phone=(body.phone||"").replace(/\\D/g,"");const amount=Math.floor(Number(body.amount));
  if(!/^254[17]\\d{8}$/.test(phone))return NextResponse.json({error:"Use phone format 2547XXXXXXXX."},{status:400});
  if(!Number.isInteger(amount)||amount<1||amount>150000)return NextResponse.json({error:"Amount must be between KSh 1 and 150,000."},{status:400});
  const {MPESA_CONSUMER_KEY:key,MPESA_CONSUMER_SECRET:secret,MPESA_SHORTCODE:shortcode,MPESA_PASSKEY:passkey,MPESA_CALLBACK_URL:callback}=process.env;
  if(!key||!secret||!shortcode||!passkey||!callback)return NextResponse.json({error:"M-Pesa is not configured. Add Daraja credentials to deployment secrets."},{status:503});
  const base=process.env.MPESA_ENV==="production"?"https://api.safaricom.co.ke":"https://sandbox.safaricom.co.ke";
  const auth=await fetch(base+"/oauth/v1/generate?grant_type=client_credentials",{headers:{Authorization:"Basic "+toBase64(key+":"+secret)},cache:"no-store"});
  if(!auth.ok)throw new Error("Could not authenticate with Daraja.");const token=(await auth.json()).access_token as string;
  const timestamp=new Date().toISOString().replace(/[-T:.Z]/g,"").slice(0,14);const password=toBase64(shortcode+passkey+timestamp);
  const response=await fetch(base+"/mpesa/stkpush/v1/processrequest",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({BusinessShortCode:shortcode,Password:password,Timestamp:timestamp,TransactionType:"CustomerPayBillOnline",Amount:amount,PartyA:phone,PartyB:shortcode,PhoneNumber:phone,CallBackURL:callback,AccountReference:"CAMPUSSOKO",TransactionDesc:body.listingId?"Campus Soko listing "+body.listingId:"Campus Soko payment"})});
  const result=await response.json();if(!response.ok||result.ResponseCode!=="0")return NextResponse.json({error:result.errorMessage||result.ResponseDescription||"STK request failed."},{status:400});
  return NextResponse.json({message:"STK push initiated. Complete the prompt on your phone.",checkoutRequestId:result.CheckoutRequestID,merchantRequestId:result.MerchantRequestID});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Payment request failed."},{status:500})}
}