import { useEffect, useState } from "react";
import {
  RefreshCcw,
  Calendar,
  CreditCard,
  CheckCircle,
  Clock,
  XCircle
} from "lucide-react";

import { refundApi } from "../api/services";
import "./RefundStatus.css";


export default function RefundStatus() {

  const [refunds, setRefunds] = useState([]);

  const [loading, setLoading] = useState(true);



  // Get logged-in user
  const user = JSON.parse(localStorage.getItem("user"));

  const userId = user?.userId || user?.id;



  useEffect(() => {

    if (userId) {
      loadRefunds();
    }
    else {
      setLoading(false);
    }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);




  const loadRefunds = async () => {

    try {

      setLoading(true);


      const response =
        await refundApi.getByUser(userId);



      setRefunds(
        Array.isArray(response.data)
          ? response.data
          : []
      );


    }
    catch(error) {

      console.error(
        "Refund loading failed",
        error
      );


      setRefunds([]);

    }
    finally {

      setLoading(false);

    }

  };





  const statusIcon = (status) => {


    switch(status) {


      case "Completed":

        return <CheckCircle size={20}/>;


      case "Processing":

        return <Clock size={20}/>;


      case "Rejected":

        return <XCircle size={20}/>;


      default:

        return <RefreshCcw size={20}/>;


    }

  };






  return (

    <div className="refund-page">


      <div className="refund-title">


        <h1>
          Refund Status
        </h1>


        <p className="subtitle">
          Track your cancelled flight refunds
        </p>


      </div>







      {

        loading ?


        (

          <div className="loading">

            Loading refunds...

          </div>

        )



        :



        refunds.length === 0 ?


        (

          <div className="empty-refund">


            <RefreshCcw size={50}/>


            <h2>
              No Refund Requests
            </h2>


            <p>
              Refund details will appear after cancelling a ticket.
            </p>


          </div>


        )



        :



        (

          <div className="refund-grid">


            {

              refunds.map((refund)=>(


                <div
                  className="refund-card"
                  key={refund.refundId}
                >




                  <div className="refund-header">


                    <h3>
                      Booking #{refund.bookingId}
                    </h3>



                    <span
                      className={
                        `status ${refund.refundStatus?.toLowerCase()}`
                      }
                    >

                      {statusIcon(refund.refundStatus)}

                      {refund.refundStatus}

                    </span>



                  </div>






                  <div className="refund-info">



                    <p>

                      <CreditCard size={18}/>

                      <strong>
                        Amount:
                      </strong>

                      ₹{refund.amount}

                    </p>





                    <p>

                      <CreditCard size={18}/>

                      <strong>
                        Payment:
                      </strong>

                      {refund.paymentMethod}

                    </p>






                    <p>

                      <Calendar size={18}/>

                      <strong>
                        Requested:
                      </strong>


                      {
                        refund.createdDate
                        ?
                        new Date(
                          refund.createdDate
                        ).toLocaleDateString()
                        :
                        "-"
                      }


                    </p>



                  </div>







                  {

                    refund.completedDate &&


                    <p className="completed-date">


                      Completed:

                      {" "}

                      {
                        new Date(
                          refund.completedDate
                        ).toLocaleDateString()
                      }


                    </p>


                  }





                </div>


              ))

            }


          </div>

        )


      }



    </div>

  );

}