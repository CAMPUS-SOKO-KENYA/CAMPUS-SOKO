import {NextResponse} from "next/server";
import {createClient as createAdmin} from "@supabase/supabase-js";
export async function POST(request:Request){
 try{
  const payload=await request.json();const callback=payload?.Body?.stkCallback;if(!callback)return NextResponse.json({ResultCode:0,ResultDesc:"Accepted"});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)return NextResponse.json({ResultCode:0,ResultDesc:"Callback received; persistence not configured."});
  const admin=createAdmin(url,key,{auth:{persistSession:false}});
  const metadata=callback.CallbackMetadata?.Item||[];const get=(name:string)=>metadata.find((x:{Name:string})=>x.Name===name)?.Value??null;
  await admin.from("payment_events").insert({merchant_request_id:callback.MerchantRequestID,checkout_request_id:callback.CheckoutRequestID,result_code:callback.ResultCode,result_description:callback.ResultDesc,amount:get("Amount"),mpesa_receipt:get("MpesaReceiptNumber"),phone_number:get("PhoneNumber"),transaction_date:get("TransactionDate"),raw_payload:payload});
  return NextResponse.json({ResultCode:0,ResultDesc:"Accepted"});
 }catch{return NextResponse.json({ResultCode:0,ResultDesc:"Received"})}
}