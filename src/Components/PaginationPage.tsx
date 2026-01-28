// import React from 'react';
// import { ChevronLeft, ChevronRight } from 'lucide-react';

// interface PaginationProps {
//   onChange: (page: number) => void;
//   pagination: {
//     current_page: number;
//     total_records: number;
//     record_limit: number;
//   };
// }

// const PaginationPage: React.FC<PaginationProps> = ({ onChange, pagination }) => {
//   const active = pagination?.current_page;
//   const totalPages = Math.ceil(pagination?.total_records / pagination?.record_limit);
//   const items: React.ReactNode[] = [];

//   const PaginationButton: React.FC<{ onClick: () => void; children: React.ReactNode; isActive?: boolean }> = ({
//     onClick,
//     children,
//     isActive = false,
//   }) => (
//     <li>
//       <button
//         onClick={onClick}
//         className={`rounded-md border border-[var(--pagination-border-color)] h-7 w-7 flex items-center flex items-center leading-normal justify-center p-0 cursor-pointer text-[13px] ${
//           isActive
//             ? 'bg-[var(--pagination-active-color)] text-[var(--text-color)] !border-[var(--pagination-active-color)]'
//             : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
//         }`}
//       >
//         {children}
//       </button>
//     </li>
//   );

//   const startPage = Math.max(1, active - 2);
//   const endPage = Math.min(totalPages, active + 2);

//   // First page
//   if (startPage > 1) {
//     items.push(
//       <PaginationButton key={1} onClick={() => active !== 1 && onChange(1)} isActive={1 === active}>
//         1
//       </PaginationButton>
//     );

//     if (startPage > 2) {
//       items.push(
//         <li key="start-dots" className="px-2 text-gray-500">
//           ...
//         </li>
//       );
//     }
//   }

//   // Pages in range
//   for (let number = startPage; number <= endPage; number++) {
//     items.push(
//       <PaginationButton key={number} onClick={() => number !== active && onChange(number)} isActive={number === active}>
//         {number}
//       </PaginationButton>
//     );
//   }

//   // Last page
//   if (endPage < totalPages) {
//     if (endPage < totalPages - 1) {
//       items.push(
//         <li key="end-dots" className="px-2 text-gray-500">
//           ...
//         </li>
//       );
//     }

//     items.push(
//       <PaginationButton
//         key={totalPages}
//         onClick={() => active !== totalPages && onChange(totalPages)}
//         isActive={totalPages === active}
//       >
//         {totalPages}
//       </PaginationButton>
//     );
//   }

//   if (!pagination?.total_records || pagination.total_records <= 0) return null;

//   return (
//     <div className="flex justify-center">
//       <ul className="flex items-center gap-2">
//         {/* Previous */}
//         <PaginationButton onClick={() => active > 1 && onChange(active - 1)}>
//           <ChevronLeft className="w-4 h-4" />
//         </PaginationButton>

//         {/* Pages */}
//         {items}

//         {/* Next */}
//         <PaginationButton onClick={() => active < totalPages && onChange(active + 1)}>
//           <ChevronRight className="w-4 h-4" />
//         </PaginationButton>
//       </ul>
//     </div>
//   );
// };

// export default PaginationPage;

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  onChange: (page: number) => void;
  pagination: {
    current_page: number;
    total_records: number;
    record_limit: number;
  };
}

const PaginationPage: React.FC<PaginationProps> = ({ onChange, pagination }) => {
  const active = pagination?.current_page;

  // ✅ Prevent Infinity
  const totalPages = Math.ceil((pagination?.total_records || 0) / (pagination?.record_limit || 1));

  // ❌ Only hide pagination if total records = 0
  if (!pagination?.total_records || pagination.total_records <= 0) return null;

  const items: React.ReactNode[] = [];

  const PaginationButton: React.FC<{ onClick: () => void; children: React.ReactNode; isActive?: boolean }> = ({
    onClick,
    children,
    isActive = false,
  }) => (
    <li>
      <button
        onClick={onClick}
        className={`rounded-md border border-[var(--pagination-border-color)] h-7 w-7 flex items-center justify-center p-0 cursor-pointer text-[13px] ${
          isActive
            ? 'bg-[var(--pagination-active-color)] text-[var(--text-color)] !border-[var(--pagination-active-color)]'
            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
        }`}
      >
        {children}
      </button>
    </li>
  );

  const startPage = Math.max(1, active - 2);
  const endPage = Math.min(totalPages, active + 2);

  // First page
  if (startPage > 1) {
    items.push(
      <PaginationButton key={1} onClick={() => active !== 1 && onChange(1)} isActive={1 === active}>
        1
      </PaginationButton>
    );

    if (startPage > 2) {
      items.push(
        <li key="start-dots" className="px-2 text-gray-500">
          ...
        </li>
      );
    }
  }

  // Pages in range
  for (let number = startPage; number <= endPage; number++) {
    items.push(
      <PaginationButton key={number} onClick={() => number !== active && onChange(number)} isActive={number === active}>
        {number}
      </PaginationButton>
    );
  }

  // Last page
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      items.push(
        <li key="end-dots" className="px-2 text-gray-500">
          ...
        </li>
      );
    }

    items.push(
      <PaginationButton
        key={totalPages}
        onClick={() => active !== totalPages && onChange(totalPages)}
        isActive={totalPages === active}
      >
        {totalPages}
      </PaginationButton>
    );
  }

  return (
    <div className="flex justify-center">
      <ul className="flex items-center gap-2">
        {/* Previous */}
        <PaginationButton onClick={() => active > 1 && onChange(active - 1)}>
          <ChevronLeft className="w-4 h-4" />
        </PaginationButton>

        {/* Pages */}
        {items}

        {/* Next */}
        <PaginationButton onClick={() => active < totalPages && onChange(active + 1)}>
          <ChevronRight className="w-4 h-4" />
        </PaginationButton>
      </ul>
    </div>
  );
};

export default PaginationPage;
