import React from "react";

interface StepperProps {
  currentStep: number;
}

export default function Stepper({ currentStep }: StepperProps) {
  const steps = [
    { num: 1, label: "Persyaratan" },
    { num: 2, label: "Isi Formulir" },
    { num: 3, label: "Input Jadwal" },
    { num: 4, label: "Surat Rujukan" },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto px-5 sm:px-6 mb-12 mt-4">
      <div className="flex items-center justify-between relative">
        {/* Connecting Line */}
        <div className="absolute top-1/2 left-0 w-full h-[2px] bg-grey-medium/30 -z-10 -translate-y-1/2" />
        {/* Active Line (red) connecting active nodes */}
        <div 
          className="absolute top-1/2 left-0 h-[3px] bg-primary -z-10 -translate-y-1/2 transition-all duration-300"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, index) => {
          const isActive = currentStep >= step.num;
          return (
            <div key={step.num} className="flex flex-col items-center relative">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors duration-300 ${
                  isActive 
                    ? "bg-primary border-primary text-white" 
                    : "bg-white border-grey-medium text-grey-medium"
                }`}
              >
                {step.num}
              </div>
              <span 
                className={`absolute -bottom-6 text-[10px] sm:text-xs font-medium whitespace-nowrap text-center ${
                  isActive ? "text-primary" : "text-grey-medium"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
