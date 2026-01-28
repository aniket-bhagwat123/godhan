import React from 'react';
import LanguageTable from './LanguageTable';
import { useAppSelector } from '../../redux/appSelector';

export const LanguageTranslatorForm: React.FC = () => {
  const { languagesAll } = useAppSelector();

  return (
    <div className="float-left w-full h-full bg-white p-[12px] rounded-[8px] ml-[10px] shadow-[0_0_30px_0_rgba(0,0,0,0.05)]">
      <LanguageTable languages={languagesAll} allowMultipleWords={false} />
    </div>
  );
};

export default LanguageTranslatorForm;
