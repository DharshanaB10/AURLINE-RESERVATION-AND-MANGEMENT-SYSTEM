import {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Search,
  Star,
  Calendar,
  User,
  Plane,
  Filter,
  MessageSquare,
  TrendingUp,
  Send
} from "lucide-react";


import { reviewsApi } from "../api/services";

import { useToast } from "../context/ToastContext";

import "./Reviews.css";



export default function Reviews(){



const { showToast } = useToast();




const [reviews,setReviews] = useState([]);

const [loading,setLoading] = useState(true);



const [search,setSearch] = useState("");

const [ratingFilter,setRatingFilter] = useState("All");

const [sortBy,setSortBy] = useState("Newest");




// ================================
// REVIEW FORM
// ================================


const [newReview,setNewReview] = useState({

userId:"",

flightId:"",

rating:5,

comments:""

});


const [submitting,setSubmitting] = useState(false);





// ================================
// LOAD REVIEWS
// ================================


useEffect(()=>{

loadReviews();

},[]);






const loadReviews = async()=>{


try{


setLoading(true);



const response =
await reviewsApi.getAll();



console.log(
"Reviews Loaded:",
response.data
);




setReviews(

Array.isArray(response.data)

?

response.data

:

[]

);



}

catch(error){



console.error(

"Review loading failed",

error.response?.data || error

);



setReviews([]);



}

finally{


setLoading(false);


}


};







// ================================
// SUBMIT REVIEW
// ================================


const submitReview = async(e)=>{


e.preventDefault();




if(
!newReview.userId ||
!newReview.flightId ||
!newReview.comments.trim()
){


showToast(

"Please fill all review details",

"error"

);


return;


}




try{


setSubmitting(true);




const data = {


userId:Number(newReview.userId),


flightId:Number(newReview.flightId),


rating:Number(newReview.rating),


comments:newReview.comments.trim()


};




console.log(
"Sending Review:",
data
);




const response =
await reviewsApi.create(data);




console.log(
"Created:",
response.data
);



showToast(
  "Review submitted successfully",
  "success"
);

setNewReview({
  userId:"",
  flightId:"",
  rating:5,
  comments:""
});

// reload reviews
const updatedReviews = await reviewsApi.getAll();

console.log("Updated Reviews:", updatedReviews.data);

setReviews(
  Array.isArray(updatedReviews.data)
    ? updatedReviews.data
    : []
);



await loadReviews();





}

catch(error){



console.error(

"Submit review failed",

error.response?.data || error

);



showToast(

"Review submission failed",

"error"

);



}

finally{


setSubmitting(false);


}


};







// ================================
// RATINGS
// ================================


const averageRating =

reviews.length === 0

?

0

:

(

reviews.reduce(

(sum,review)=>

sum + Number(review.rating),

0

)

/

reviews.length

).toFixed(1);





const totalFive =

reviews.filter(

r=>Number(r.rating)===5

).length;




const totalFour =

reviews.filter(

r=>Number(r.rating)===4

).length;







// ================================
// FILTER + SORT
// ================================


const filteredReviews = useMemo(()=>{


let data=[...reviews];





if(search.trim() !== ""){


data=data.filter(review=>{


const passenger =

`${review.user?.firstName || ""}

${review.user?.lastName || ""}`

.toLowerCase();




const flight =

review.flight?.flightNumber

?.toLowerCase()

||"";




const comment =

review.comments

?.toLowerCase()

||"";




return (

passenger.includes(
search.toLowerCase()
)

||

flight.includes(
search.toLowerCase()
)

||

comment.includes(
search.toLowerCase()
)

);


});


}






if(ratingFilter !== "All"){


data=data.filter(

review=>

Number(review.rating)

===

Number(ratingFilter)

);


}






if(sortBy==="Highest"){


data.sort(

(a,b)=>

Number(b.rating)-Number(a.rating)

);


}

else if(sortBy==="Lowest"){


data.sort(

(a,b)=>

Number(a.rating)-Number(b.rating)

);


}

else{


data.sort(

(a,b)=>

new Date(b.createdAt)

-

new Date(a.createdAt)

);


}



return data;



},[

reviews,

search,

ratingFilter,

sortBy

]);
return (

<div className="reviews-page">



{/* ===========================
 WRITE REVIEW FORM
=========================== */}


<section className="review-form">


<h2>
Write Your Flight Review
</h2>




<form
onSubmit={submitReview}
>



<div className="form-row">



<div>

<label>
Passenger ID
</label>


<input

type="number"

placeholder="Enter User ID"

value={newReview.userId}


onChange={(e)=>

setNewReview({

...newReview,

userId:e.target.value

})

}


/>


</div>






<div>


<label>
Flight ID
</label>



<input

type="number"

placeholder="Enter Flight ID"

value={newReview.flightId}



onChange={(e)=>

setNewReview({

...newReview,

flightId:e.target.value

})

}


/>


</div>




</div>








<div>


<label>
Rating
</label>



<select


value={newReview.rating}



onChange={(e)=>

setNewReview({

...newReview,

rating:e.target.value

})

}


>



<option value="5">

⭐⭐⭐⭐⭐ Excellent

</option>


<option value="4">

⭐⭐⭐⭐ Good

</option>


<option value="3">

⭐⭐⭐ Average

</option>


<option value="2">

⭐⭐ Poor

</option>


<option value="1">

⭐ Bad

</option>



</select>



</div>









<div>


<label>
Comment
</label>



<textarea


rows="4"


placeholder="Share your travel experience..."


value={newReview.comments}



onChange={(e)=>

setNewReview({

...newReview,

comments:e.target.value

})

}


/>


</div>









<button

type="submit"

disabled={submitting}


className="submit-review-btn"

>



<Send size={18}/>



{

submitting

?

"Submitting..."

:

"Submit Review"

}



</button>





</form>



</section>









{/* ===========================
 REVIEW BANNER
=========================== */}





<section className="reviews-banner">





<div className="banner-left">



<h1>

Passenger Reviews

</h1>




<p>

Discover authentic travel experiences shared by passengers from different airlines and routes.

</p>



</div>






<div className="banner-right">



<div className="overall-rating">



<h2>

{averageRating}

</h2>




<div className="stars">



{

[1,2,3,4,5]

.map(star=>(



<Star


key={star}


size={22}


color="#FFD54F"



fill={

star <= Math.round(averageRating)

?

"#FFD54F"

:

"transparent"

}



/>


))


}



</div>





<span>

{reviews.length} Reviews

</span>




</div>



</div>





</section>









{/* ===========================
 STATISTICS
=========================== */}





<section className="review-stats">





<div className="stat-card">


<TrendingUp size={30}/>


<h2>

{reviews.length}

</h2>



<p>

Total Reviews

</p>



</div>







<div className="stat-card">


<Star size={30}/>


<h2>

{totalFive}

</h2>



<p>

5 Star Reviews

</p>



</div>







<div className="stat-card">


<Star size={30}/>


<h2>

{totalFour}

</h2>



<p>

4 Star Reviews

</p>



</div>







<div className="stat-card">


<MessageSquare size={30}/>


<h2>

{averageRating}

</h2>



<p>

Average Rating

</p>



</div>





</section>









{/* ===========================
 SEARCH + FILTER
=========================== */}





<section className="review-toolbar">






<div className="search-box">



<Search size={18}/>




<input


type="text"


placeholder="Search passenger, flight or review..."



value={search}



onChange={(e)=>

setSearch(e.target.value)

}


/>



</div>









<div className="toolbar-right">





<div className="filter-box">



<Filter size={18}/>




<select


value={ratingFilter}



onChange={(e)=>

setRatingFilter(e.target.value)

}



>



<option value="All">

All Ratings

</option>



<option value="5">

⭐⭐⭐⭐⭐

</option>



<option value="4">

⭐⭐⭐⭐

</option>



<option value="3">

⭐⭐⭐

</option>



<option value="2">

⭐⭐

</option>



<option value="1">

⭐

</option>



</select>



</div>








<select


value={sortBy}



onChange={(e)=>

setSortBy(e.target.value)

}



>



<option value="Newest">

Newest

</option>



<option value="Highest">

Highest Rating

</option>



<option value="Lowest">

Lowest Rating

</option>



</select>






</div>





</section>
{/* ===========================
 LOADING
=========================== */}


{
loading &&

<div className="loading">

Loading passenger reviews...

</div>

}







{/* ===========================
 EMPTY STATE
=========================== */}




{

!loading &&

filteredReviews.length === 0 &&



<div className="empty-state">


<MessageSquare size={70}/>



<h2>

No Reviews Found

</h2>




<p>

No passenger reviews match your search.

</p>



</div>



}









{/* ===========================
 REVIEW CARDS
=========================== */}




<div className="reviews-grid">





{

filteredReviews.map((review)=>(




<div

className="review-card"

key={review.reviewId}

>






{/* HEADER */}



<div className="review-header">





<div className="avatar">



{


review.user?.firstName


?


review.user.firstName
.charAt(0)
.toUpperCase()



:

"U"



}



</div>









<div className="review-user">





<h3>


<User size={16}/>


{


review.user?.firstName

}


{" "}


{


review.user?.lastName

}



</h3>






<span>


<Plane size={15}/>



Flight :


{" "}



{


review.flight?.flightNumber

||

"N/A"

}




</span>






</div>





</div>









{/* RATING */}



<div className="rating-row">



{


[1,2,3,4,5]

.map(star=>(



<Star



key={star}



size={18}



color="#FFD54F"




fill={



star <= Number(review.rating)



?

"#FFD54F"



:

"transparent"



}



/>


))



}



</div>









{/* COMMENT */}




<div className="comment-box">



<MessageSquare size={18}/>



<p>

{

review.comments

}


</p>



</div>









{/* FOOTER */}




<div className="review-footer">





<span>


<Calendar size={15}/>



{


new Date(

review.createdAt

)

.toLocaleDateString()



}



</span>







<span className="rating-badge">



{


review.rating

}



★



</span>






</div>







</div>





))


}





</div>







</div>





);



}

