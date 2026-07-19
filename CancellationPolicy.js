import {
  Clock,
  Wallet,
  AlertCircle,
  CheckCircle
} from "lucide-react";

import "./CancellationPolicy.css";


export default function CancellationPolicy(){


return (

<div className="policy-page">


<h1>
Cancellation Policy
</h1>


<p className="subtitle">
Understand cancellation charges and refund rules
</p>



<div className="policy-grid">



<div className="policy-card">

<CheckCircle/>

<h3>
48+ Hours Before Departure
</h3>


<p>
90% refund after cancellation charges.
</p>


</div>




<div className="policy-card">

<Clock/>

<h3>
24 - 48 Hours Before Departure
</h3>


<p>
70% refund will be processed.
</p>


</div>





<div className="policy-card">

<AlertCircle/>

<h3>
Less Than 24 Hours
</h3>


<p>
Only partial refund is available.
</p>


</div>





<div className="policy-card">

<Wallet/>

<h3>
No Show
</h3>


<p>
Tickets are non-refundable.
</p>


</div>



</div>



<div className="refund-process">


<h2>
Refund Process
</h2>


<ul>

<li>
Cancellation request submitted
</li>

<li>
Airline verifies booking
</li>

<li>
Refund initiated
</li>

<li>
Amount credited to payment method
</li>


</ul>


</div>



</div>


);

}