"use client"

import { GraduationCap, Mail, Award, Briefcase } from "lucide-react"
import type { CollegeDetails } from "@/lib/db"

type Faculty = NonNullable<CollegeDetails["faculty"]>[number]

/**
 * Faculty cards (KollegeApply-style). Data is entered via the admin/agent
 * panel (bulk JSON or manual edit) into `details.faculty[]`. Renders nothing
 * when no faculty has been added yet, so the section stays clean until populated.
 */
export default function FacultyCards({ faculty, collegeName }: { faculty?: Faculty[]; collegeName: string }) {
  if (!faculty?.length) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {faculty.map((f, i) => (
        <div key={i} className="bg-white border border-gray-100 rounded-2xl p-4 hover:border-orange-200 hover:shadow-md transition-all">
          <div className="flex items-center gap-3 mb-3">
            {f.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={f.image} alt={f.name} className="w-14 h-14 rounded-full object-cover shrink-0 bg-gray-100" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shrink-0">
                <span className="text-white font-extrabold text-lg">{f.name.charAt(0).toUpperCase()}</span>
              </div>
            )}
            <div className="min-w-0">
              <p className="font-bold text-gray-900 text-sm leading-snug truncate">{f.name}</p>
              {f.designation && <p className="text-xs text-orange-600 font-medium truncate">{f.designation}</p>}
              {f.department && <p className="text-[11px] text-gray-400 truncate">{f.department}</p>}
            </div>
          </div>

          <div className="space-y-1.5 border-t border-gray-50 pt-3">
            {f.qualification && (
              <p className="flex items-start gap-2 text-xs text-gray-600">
                <GraduationCap className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                <span>{f.qualification}</span>
              </p>
            )}
            {f.specialization && (
              <p className="flex items-start gap-2 text-xs text-gray-600">
                <Award className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                <span>{f.specialization}</span>
              </p>
            )}
            {f.experience && (
              <p className="flex items-start gap-2 text-xs text-gray-600">
                <Briefcase className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                <span>{f.experience} experience</span>
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
