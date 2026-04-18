import './App.css'
import { useQuery } from '@tanstack/react-query'
import ErrorState from './components/ErrorState'
import Header from './components/Header'
import { useState, useMemo } from 'react'
import LoadingState from './components/LoadingState'
import Toolbar from './components/Toolbar'
import UserCard from './components/UserCard'

const API_URL = 'https://jsonplaceholder.typicode.com/users'

async function fetchUsers() {
  const res = await fetch(API_URL)

  if(!res.ok) {
   throw new Error("Failed to fetch users")
  }

  return res.json()
}



function App() {

  const [ search, setSearch ] = useState('');
  const [ selectedIds, setSelectedIds ] = useState([]) 

  //we use useQuery hook instead of useEffect
  const { data = [], isLoading, isError, error, isFetching, refetch } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers, //upar wala fetch func
  });

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return data

    return data.filter((user) => {
      return(
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.company?.name?.toLowerCase().includes(term)
      )
    })
  },[data, search])

  const toggleSelected = (id) => {
    setSelectedIds((prev) =>
     prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
   )
  }

 if(isLoading) return <LoadingState />
 if(isError) return <ErrorState message={error.message} onRetry={refetch} />


  return (
     <main className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-sky-100 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-7xl">
      <Header
       totalUsers={data.length}
       selectedCount={selectedIds.length}
       isFetching={isFetching}
      />

      <Toolbar
       search={search}
       setSearch={setSearch}
       onRefresh={refetch}
       isFetching={isFetching}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-slate-200">
         queryKey: ['users']
      </span>

     <span className="rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-slate-200">
        staleTime: 5000ms
      </span>
      <span className="rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-slate-200">
        Cached & background refetch
      </span>
    </div>

    {filteredUsers.length === 0 ? (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
        <p className="text-lg font-semibold text-slate-800">No users found</p>
        <p className="mt-2 text-sm text-slate-500">Try a different search keyword.</p>
      </div>

    ) : (
      <div  className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" >
          
        {filteredUsers.map((user) => (
          <UserCard
          key={user.id}
          user={user}
          isSelected={selectedIds.includes(user.id)}
          onToggle={toggleSelected }
          />
         ))
        }
      </div>
    )}
      
      </div>
    </main>
  )
}

export default App
