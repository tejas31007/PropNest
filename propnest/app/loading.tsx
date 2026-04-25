export default function Loading() {
  return (
    <div className="min-h-screen p-10 flex flex-col gap-6">
      <div className="h-10 w-64 bg-gray-200 rounded-xl animate-pulse"></div>
      <div className="h-6 w-96 bg-gray-200 rounded-xl animate-pulse delay-75"></div>
      
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
         <div className="h-32 bg-gray-200 rounded-3xl animate-pulse delay-100"></div>
         <div className="h-32 bg-gray-200 rounded-3xl animate-pulse delay-150"></div>
         <div className="h-32 bg-gray-200 rounded-3xl animate-pulse delay-200"></div>
         <div className="h-32 bg-gray-200 rounded-3xl animate-pulse delay-300"></div>
      </div>

      <div className="flex-1 mt-6 h-full min-h-[400px] bg-gray-200 rounded-3xl animate-pulse delay-500"></div>
    </div>
  );
}
