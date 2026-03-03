export default function Editpanel(){
    return(
     <ul className="space-y-1 w-30">
            {/* Explorer Section */}

                <ul className="text-sm">
  <li>
    <button title="Cut" className="cursor-pointer flex items-center gap-3 w-full  py-1 rounded-lg hover:bg-purple-200 transition justify-between">
      ✂️
      <span className="text-gray-700 pr-1">Ctrl+X</span>
    </button>
  </li>

  <li>
    <button title="Copy" className="cursor-pointer flex items-center gap-3 w-full py-1 rounded-lg hover:bg-purple-200 transition justify-between">
      📋
      <span className="text-gray- pr-1">Ctrl+C</span>
    </button>
  </li>

  <li>
    <button title="Paste" className="cursor-pointer flex items-center gap-3 w-full py-1 rounded-lg hover:bg-purple-200 transition justify-between">
      📌
      <span className="text-gray-700 pr-1">Ctrl+V</span>
    </button>
  </li>
</ul>
         </ul>
    );
}