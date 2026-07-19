import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarClock,
  Plane,
  MapPin,
  Ticket,
  CreditCard,
  User,
  Luggage,
  Clock,
  Users,
  Mail
} from "lucide-react";


import { bookingsApi } from "../api/services";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";
import { sendEmailNotification } from "../utils/notifications";


import Money from "../components/Money";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";
import SplitPayModal from "../components/SplitPayModal";


import "../pages/MyBookings.css";



function daysUntil(dateStr){

  const today = new Date();

  today.setHours(0,0,0,0);


  const target = new Date(dateStr);

  target.setHours(0,0,0,0);


  return Math.round(
    (target - today) /
    (1000*60*60*24)
  );

}



function cityImage(city){

 return `https://picsum.photos/seed/${city}/600/350`;

}




export default function MyBookings(){


const { user } = useAuth();

const { showToast } = useToast();

const { t } = useLanguage();

const navigate = useNavigate();



const [bookings,setBookings] = useState([]);

const [loading,setLoading] = useState(true);


const [cancelTarget,setCancelTarget] = useState(null);

const [selectedBooking,setSelectedBooking] = useState(null);

const [splitTarget,setSplitTarget] = useState(null);





const load = async()=>{


 setLoading(true);


 try{


 const res =
 await bookingsApi.getByUser(user.userId);


 setBookings(res.data || []);


 }
 catch(error){


 showToast(
 t("myBookings.loadFailed"),
 "error"
 );


 }
 finally{

 setLoading(false);

 }


};






useEffect(()=>{


 if(user)

 load();


// eslint-disable-next-line react-hooks/exhaustive-deps
},[user]);








const handleCancel = async()=>{


try{


const response =
await bookingsApi.cancel(cancelTarget);



showToast(
 t("myBookings.cancelledToast", { amount: response.data.refundAmount })
);



const cancelledFlight =
bookings.find(b => b.bookingId === cancelTarget);

if(user?.email && cancelledFlight){

sendEmailNotification(user.userId, {
category:"cancellationRefund",
to:user.email,
subject:t("myBookings.emailCancelSubject", { flightNumber: cancelledFlight.flightNumber }),
body:t("myBookings.emailCancelBody", { flightNumber: cancelledFlight.flightNumber, amount: response.data.refundAmount })
});

}



setCancelTarget(null);

setSelectedBooking(null);



await load();



navigate("/refund-status");



}
catch(error){


showToast(

error?.response?.data?.message ||
t("myBookings.cancelFailed"),

"error"

);


setCancelTarget(null);


}


};





const handleEmailItinerary = (b) => {

if(!user?.email){
showToast(t("myBookings.addEmailFirst"), "error");
return;
}

const { sent } = sendEmailNotification(user.userId, {
category:"bookingConfirmation",
to:user.email,
subject:t("myBookings.emailItinerarySubject", { flightNumber: b.flightNumber }),
body:t("myBookings.emailItineraryBody", { source: b.source || t("myBookings.source"), destination: b.destination || t("myBookings.destination"), date: b.travelDate, status: b.bookingStatus })
});

showToast(
sent
? t("myBookings.itineraryEmailedToast", { email: user.email })
: t("myBookings.emailsOffToast")
);

};



if(loading)

return (

<Loader label={t("myBookings.loadingBookings")} />

);





return (


<div className="booking-page">


<div
className="booking-hero"
style={{

backgroundImage:

`linear-gradient(rgba(8,30,80,.65),rgba(0,80,180,.65)),
url(https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80)`

}}
>


<div className="booking-overlay">


<h1>
{t("myBookings.heroTitle")}
</h1>


<p>

{t("myBookings.heroSubtitle")}

</p>


</div>


</div>
{
bookings.length === 0 &&

<EmptyState
message={t("myBookings.noBookings")}
/>

}



<div className="booking-grid">


{

bookings.map((b)=>{


const daysLeft = daysUntil(b.travelDate);


const showCountdown =
b.bookingStatus === "Confirmed"
&&
daysLeft >= 0;



return (


<div
className="booking-card"
key={b.bookingId}
>



<div
className="booking-image"

style={{

backgroundImage:
`url(${cityImage(
b.destination || "travel"
)})`

}}

>


<span className="status-badge">

{b.bookingStatus}

</span>


</div>





<div className="booking-body">


<div className="booking-header">


<h2>

<Plane size={18}/>

Flight {b.flightNumber}

</h2>



<div className="price">

<Money amount={b.totalAmount}/>

</div>



</div>






<div className="route">


<div>

<MapPin size={16}/>

<strong>

{b.source || t("myBookings.source")}

</strong>


</div>



<div className="route-line">

────────✈────────

</div>



<div>

<MapPin size={16}/>

<strong>

{b.destination || t("myBookings.destination")}

</strong>


</div>



</div>







<div className="booking-info">



<div>

<User size={15}/>

{t("myBookings.passenger")}

<br/>

<strong>

{user?.username}

</strong>

</div>




<div>

<Ticket size={15}/>

{t("myBookings.pnr")}

<br/>

<strong>

BK{b.bookingId}X9

</strong>

</div>




<div>

<Luggage size={15}/>

{t("myBookings.seat")}

<br/>

<strong>

12A

</strong>

</div>





<div>

<CreditCard size={15}/>

{t("myBookings.payment")}

<br/>

<strong>

{t("myBookings.paid")}

</strong>

</div>



</div>







<div className="travel-date">


<Clock size={16}/>


{t("myBookings.travelDate")}


<strong>

{b.travelDate}

</strong>


</div>







{

showCountdown &&


<div className="countdown">


<CalendarClock size={16}/>


{

daysLeft === 0

?

t("myBookings.todayJourney")

:

t("myBookings.daysRemaining", { days: daysLeft })

}



</div>



}








<div className="booking-buttons">



<button

className="btn-solid"

onClick={()=>navigate(`/ticket/${b.bookingId}`)}

>

{t("myBookings.viewTicket")}

</button>





<button

className="btn-outline"

>

{t("myBookings.downloadTicket")}

</button>



<button

className="btn-outline"

onClick={()=>handleEmailItinerary(b)}

>

<Mail size={15}/> {t("myBookings.emailItinerary")}

</button>






{

b.bookingStatus === "Confirmed" &&


<button

className="btn-outline"

onClick={()=>{

setSplitTarget(b);

}}

>

<Users size={15}/> {t("myBookings.splitWithFriends")}

</button>


}


{

b.bookingStatus === "Confirmed" &&


<button

className="btn-warning"

onClick={()=>{


setSelectedBooking(b);

setCancelTarget(b.bookingId);


}}

>

{t("myBookings.cancelTicket")}

</button>


}



</div>






</div>



</div>



);


})


}



</div>







{
cancelTarget &&

<ConfirmDialog

title={t("myBookings.cancelBookingTitle")}

onCancel={()=>{


setCancelTarget(null);

setSelectedBooking(null);


}}

onConfirm={handleCancel}

>


<div className="cancel-modal">



<div className="cancel-banner">

<Plane size={36}/>

<h2>
{t("myBookings.flightCancellation")}
</h2>


<p>

{t("myBookings.sorryMessage")}

</p>


</div>








<div className="cancel-section">


<h3>
{t("myBookings.reasonTitle")}
</h3>



<label className="cancel-option">

<input
type="radio"
name="reason"
defaultChecked
/>

{t("myBookings.reasonChangePlans")}

</label>




<label className="cancel-option">

<input
type="radio"
name="reason"
/>

{t("myBookings.reasonEmergency")}

</label>




<label className="cancel-option">

<input
type="radio"
name="reason"
/>

{t("myBookings.reasonCheaper")}

</label>



<label className="cancel-option">

<input
type="radio"
name="reason"
/>

{t("myBookings.reasonHealth")}

</label>




</div>









<div className="refund-box">


<h3>
{t("myBookings.refundSummary")}
</h3>





<div className="refund-row">


<span>
{t("myBookings.ticketAmount")}
</span>


<strong>

₹{selectedBooking?.totalAmount || 0}

</strong>


</div>







<div className="refund-row">


<span>
{t("myBookings.cancellationFee")}
</span>


<strong className="text-danger">

- ₹500

</strong>


</div>







<div className="refund-row total">


<span>

{t("myBookings.refundAmount")}

</span>


<strong className="text-success">

₹{
(selectedBooking?.totalAmount || 0) - 500
}

</strong>


</div>



</div>









<div className="refund-info">


<h4>
{t("myBookings.importantInfo")}
</h4>


<ul>


<li>
<span dangerouslySetInnerHTML={{ __html: t("myBookings.infoProcessing") }} />
</li>


<li>
{t("myBookings.infoCredited")}
</li>


<li>
{t("myBookings.infoUndone")}
</li>


<li>
{t("myBookings.infoSeatAvailable")}
</li>


</ul>


</div>








<div className="warning-box">


<span dangerouslySetInnerHTML={{ __html: t("myBookings.warningConfirm") }} />


</div>





</div>



</ConfirmDialog>


}

{splitTarget && (
  <SplitPayModal booking={splitTarget} onClose={() => setSplitTarget(null)} />
)}






</div>


);


}