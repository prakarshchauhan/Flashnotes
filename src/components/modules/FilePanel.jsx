export default function Filepanel(){
    return(
     <ul className="space-y-1 w-60">

            {/* File Section */}
            <li>
              <details className="group/file">
                <summary className="flex items-center gap-2 cursor-pointer list-none py-1 hover:bg-purple-200 rounded px-1">
                  <span className="transition-transform group-open/file:rotate-90">
                    ▶
                  </span>
                  <span className="flex justify-between items-center w-full text-base">
                    <span className="underline font-semibold">File</span>
                    <span>📄</span>
                  </span>
                </summary>

                <ul className="px-6 mt-1 space-y-2">
                  <li>
                    <input
                      type="text"
                      placeholder="Enter file name"
                      className="w-50 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1"
                      />
                  </li>

                  <li>
                    <details className="group/recent">
                      <summary className="flex items-center gap-2 cursor-pointer list-none py-1 hover:bg-purple-200 rounded px-1">
                        <span className="transition-transform group-open/recent:rotate-90">
                          ▶
                        </span>
                        <span className="font-medium">Recent</span>
                      </summary>

                      <ol className="px-5 italic text-sm space-y-1">
                        <li>📄App.jsx</li>
                        <li>📄App.css</li>
                        <li>📄index.html</li>
                      </ol>
                    </details>
                  </li>
                </ul>
              </details>
            </li>

            {/* Explorer Section */}
            <li>
              <details className="group">
                <summary className="flex items-center gap-2 cursor-pointer list-none py-1 hover:bg-purple-200 rounded px-1">
                  <span className="transition-transform group-open:rotate-90">
                    ▶
                  </span>
                  <span className="flex justify-between items-center w-full text-base">
                    <span className="underline font-semibold">Explorer</span>
                    <span>🗃️</span>
                  </span>
                </summary>

                <ol className="px-6 italic text-sm space-y-1">
                  <li>📄 App.jsx</li>
                  <li>📄 App.css</li>
                  <li>📄 index.html</li>
                </ol>
              </details>
            </li>
          </ul>
    );
}