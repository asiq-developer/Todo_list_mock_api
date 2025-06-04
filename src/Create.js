import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'


const Create = () => {
    const [name, setname] = useState('')
    const [email, setemail] = useState('')  
    const [check, setcheck] = useState(false)

     const nav = useNavigate()

    const sendata = async()=>{
      await axios.post('https://6792230fcf994cc68048d81c.mockapi.io/Data',{name,email,check})
     nav('/read')
  
        

    }
  return (
    <div>
        <input type ='text' value={name} onChange={e=>setname(e.target.value)}/>   
        <input type ='text' value={email} onChange={e=>setemail(e.target.value)}/>
        <input type ='checkbox' checked={check} onChange={()=>setcheck(!check)}/>
        <button onClick={sendata}>enter</button>
      
    </div>
  )
} 
                                    

export default Create




