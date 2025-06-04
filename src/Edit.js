// import React, { useEffect, useState } from 'react'
// import axios from 'axios'
// import { useNavigate } from 'react-router-dom'



// const Edit = () => {
//     const [name, setname] = useState('')
//     const [email, setemail] = useState('')  
//     const [check, setcheck] = useState(false)
//     const [id, setid] = useState('')

//     const nav = useNavigate()

//     const editdata = async()=>{
//       await axios.put(`https://6792230fcf994cc68048d81c.mockapi.io/Data/${id}`,{id,name,email,check})
//       nav('/read')
//   }
//   useEffect(()=>{   
//     setid(localStorage.getItem('id', id))
//     setname(localStorage.getItem('name', name))
//     setemail(localStorage.getItem('email', email))
//     setcheck(localStorage.getItem('check', check))
// },[])
//   return (
//     <div>
//         <input type ='text' value={name} onChange={e=>setname(e.target.value)}/>
//         <input type ='text' value={email} onChange={e=>setemail(e.target.value)}/>
//         <input type ='checkbox' checked={check} onChange={()=>setcheck(!check)}/>
//         <button onClick={editdata}>enter</button>
      
//     </div>
//   )
// }

// export default Edit