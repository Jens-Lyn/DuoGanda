function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-uganda-white p-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-6 flex justify-center gap-1">
          <div className="h-3 w-12 rounded-full bg-uganda-black" />
          <div className="h-3 w-12 rounded-full bg-uganda-yellow" />
          <div className="h-3 w-12 rounded-full bg-uganda-red" />
        </div>
        <h1 className="mb-2 text-4xl font-bold text-uganda-black">
          DuoGanda
        </h1>
        <p className="mb-8 text-lg text-uganda-grey">
          Learn Luganda, one lesson at a time
        </p>
        <div className="rounded-2xl border-2 border-uganda-black bg-uganda-white p-6 shadow-lg">
          <p className="mb-4 text-uganda-black">
            Phase 0: Project setup complete.
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-uganda-grey">
            <span className="inline-block h-2 w-2 rounded-full bg-uganda-red" />
            <span>Red</span>
            <span className="inline-block h-2 w-2 rounded-full bg-uganda-black" />
            <span>Black</span>
            <span className="inline-block h-2 w-2 rounded-full bg-uganda-yellow" />
            <span>Yellow</span>
            <span className="inline-block h-2 w-2 rounded-full bg-uganda-white ring-1 ring-uganda-grey" />
            <span>White</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
