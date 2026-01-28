import React, { useEffect, useRef, useState } from 'react';
import { X, Pencil, Plus, CircleX } from 'lucide-react';
import CommonScrollbars from '../../Components/CommonScrollbars';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { PrivateRoutesLinks } from '../../utils/static';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { removeFields } from '../../utils/removeFields';
import type { ListTypes, TranslationResponse } from './utils/types';
import { useAppSelector } from '../../redux/appSelector';
import { LogoutUser } from '../../Components/LogoutUser';
import { useDispatch } from 'react-redux';

interface Language {
  language: string;
  deletedAt: string | null;
  isActive: boolean;
  code: string;
  _id: string;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  languages: Language[];
  allowMultipleWords?: boolean;
}

interface WordRow {
  id: number;
  mainWord: string;
  translations: Record<string, string>;
  isEditing?: boolean;
}

const LanguageTable: React.FC<Props> = ({ languages, allowMultipleWords = true }) => {
  const params = useParams<{ id: string }>();
  const { translations, accessToken } = useAppSelector();
  const translationsData = translations?.list?.find((item: ListTypes) => item._id === params.id);
  const [entries, setEntries] = useState<WordRow[]>([]);
  const [newWord, setNewWord] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Modal state
  const [modalData, setModalData] = useState<{ wordId: number; langCode: string } | null>(null);
  const [modalValue, setModalValue] = useState('');
  const [modalError, setModalError] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (translationsData) {
      setIsEditMode(true);
      setNewWord(translationsData.en as string);
      const removeUnwanted = removeFields(translationsData, ['createdAt', 'updatedAt', 'deletedAt', '_id']);
      const result = Object.entries(removeUnwanted).map(([code, value]) => ({ code, value }));

      const newEntry: WordRow = {
        id: Date.now(),
        mainWord: translationsData.en as string,
        translations: {
          en: translationsData.en as string, // ✅ default English word
          ...Object.fromEntries(result.filter((l) => l.code !== 'en').map((l) => [l.code, l.value as string])),
        },
      };

      setEntries([newEntry]);
      setError('');
      setIsEditMode(false);
    }
  }, [translationsData, setEntries, setIsEditMode, setNewWord]);

  // 🔹 Add new English word
  const handleAddWord = () => {
    const trimmed = newWord.trim().toLowerCase();
    if (!trimmed) return setError('Word cannot be empty');
    if (entries.some((e) => e.mainWord.toLowerCase() === trimmed)) {
      setError('Duplicate word should not be added');
      return;
    }

    const newEntry: WordRow = {
      id: Date.now(),
      mainWord: trimmed,
      translations: {
        en: trimmed, // ✅ default English word
        ...Object.fromEntries(languages.filter((l) => l.code !== 'en').map((l) => [l.code, ''])),
      },
    };

    setEntries((prev) => [...prev, newEntry]);
    setError('');
    setIsEditMode(false);
  };

  // 🔹 Update translation
  const handleTranslationChange = (id: number, code: string, value: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, translations: { ...e.translations, [code]: value } } : e))
    );
  };

  // 🔹 Edit main English word
  const handleEditMainWord = (id: number, value: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, mainWord: value, translations: { ...e.translations, en: value } } : e))
    );
  };

  // 🔹 Confirm edit of English word (check duplicates)
  const confirmEditWord = (id: number) => {
    const wordObj = entries.find((e) => e.id === id);
    if (!wordObj) return;

    const trimmed = wordObj.mainWord.trim().toLowerCase();
    if (!trimmed) {
      setError('Word cannot be empty');
      return;
    }
    if (entries.some((e) => e.id !== id && e.mainWord.toLowerCase() === trimmed)) {
      setError('Duplicate word should not be added');
      return;
    }

    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, mainWord: wordObj.mainWord.trim(), isEditing: false } : e))
    );
    setError('');
  };

  // 🔹 Delete a word row
  const handleDelete = (id: number) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  // 🔹 Submit final data
  const handleSubmit = () => {
    const payload = entries.map((e) => ({
      // language_id: languages.map((l) => l._id),
      translations: e.translations,
      // mainWord: e.mainWord,
    }));

    let filteredData;

    if (params.id) {
      filteredData = removeFields(payload[0], ['createdAt', 'updatedAt', 'deletedAt', '_id']);
    } else {
      filteredData = payload[0];
    }

    CommonApiRequest<TranslationResponse>(
      params.id ? 'PUT' : 'POST',
      params.id ? `${ApiUrls.UPDATE_TRANSLATIONS}/${params.id}` : ApiUrls.ADD_TRANSLATIONS,
      filteredData,
      setLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        navigate(PrivateRoutesLinks.LANGUAGE_TRANSLATOR);
        toast.success(res.message);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        toast.error(res.message);
        setLoading(false);
      }
    });
  };

  // When isEditMode changes, focus the input
  useEffect(() => {
    if (isEditMode && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditMode]);

  const EditMainWord = () => {
    setIsEditMode(true);
  };

  // Check all values except 'en'
  const allOtherEmpty =
    entries?.length > 0
      ? Object.entries(entries[0].translations)
          .filter(([key]) => key !== 'en')
          .every(([, value]) => value === '')
      : true;

  return (
    <div className="float-left w-full">
      {/* Add/Edit new word form */}
      <div className="flex items-center gap-2 mb-3">
        <input
          type="text"
          placeholder="Enter English word"
          id="newWordTextField"
          ref={inputRef}
          value={newWord}
          onChange={(e) => {
            setNewWord(e.target.value);
            setError('');
          }}
          disabled={
            !allowMultipleWords && entries.length > 0 && !isEditMode // disable if single word exists and not editing
          }
          className={`border h-[38px] text-[13px] rounded w-[300px] p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300 ${
            error ? 'border-red-500' : 'border-gray-300'
          } ${!allowMultipleWords && entries.length > 0 && !isEditMode ? 'opacity-90 bg-gray-100 cursor-not-allowed' : ''}`}
        />

        {!allowMultipleWords && entries.length === 0 ? (
          <button
            onClick={handleAddWord}
            className="bg-[var(--mainBg-color)] !text-[14px] text-white px-4 py-2 rounded hover:bg-blue-600 transition cursor-pointer capitalize "
          >
            Add Word
          </button>
        ) : !allowMultipleWords && entries.length === 1 ? (
          <div className="flex gap-2">
            {!isEditMode ? (
              <button
                onClick={() => EditMainWord()}
                className="bg-[var(--mainBg-color)] !text-[14px] text-white px-4 py-2 rounded hover:bg-blue-600 transition cursor-pointer capitalize "
              >
                Edit
              </button>
            ) : (
              <button
                onClick={() => {
                  handleEditMainWord(entries[0].id, newWord);
                  setIsEditMode(false);
                  setNewWord(entries[0].mainWord);
                  setError('');
                }}
                className="bg-[var(--mainBg-color)] !text-[14px] text-white px-4 py-2 rounded hover:bg-blue-600 transition cursor-pointer capitalize "
              >
                Save
              </button>
            )}

            <button
              onClick={() => {
                handleDelete(entries[0].id);
                setNewWord('');
                setIsEditMode(false);
                setError('');
              }}
              className="bg-[#fb2c36] !text-[14px] text-white px-4 py-2 rounded hover:bg-red transition cursor-pointer capitalize "
            >
              Clear
            </button>
          </div>
        ) : allowMultipleWords ? (
          <button
            onClick={handleAddWord}
            className="bg-[var(--mainBg-color)] !text-[14px] text-white px-4 py-2 rounded hover:bg-blue-600 transition cursor-pointer capitalize "
          >
            Add Word
          </button>
        ) : null}
      </div>
      {error && (
        <p className="flex items-center align-middle text-[13px] text-red-500 text-sm mt-1">
          <CircleX className="w-4 h-4 mr-1" />
          {error}
        </p>
      )}

      {/* Table */}
      <div className="gstreporttableadded">
        <CommonScrollbars style={{ height: 450 }}>
          {entries.length > 0 && (
            <table className="float-left w-full border-collapse">
              <thead className="thead_parent sticky left-0 top-0 z-[9] shadow-[0px_1px_0px_0px_#dee2e6]">
                <tr>
                  <th
                    style={{ width: '200px' }}
                    className="text-[13px] font-medium px-[10px] py-[10px] bg-[#F8F9FD] text-[#212529] relative border-b-1 border-b-gray-200 text-left font-semibold"
                  >
                    S.No
                  </th>
                  <th
                    style={{ width: '200px' }}
                    className="text-[13px] font-medium px-[10px] py-[10px] bg-[#F8F9FD] text-[#212529] relative border-b-1 border-b-gray-200 text-left font-semibold"
                  >
                    English
                  </th>
                  {languages
                    .filter((l) => l.code !== 'en')
                    .map((lang) => (
                      <th
                        key={lang._id}
                        style={{ width: '200px' }}
                        className="text-[13px] font-medium px-[10px] py-[10px] bg-[#F8F9FD] text-[#212529] relative border-b-1 border-b-gray-200 text-left font-semibold"
                      >
                        {lang.language}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, idx) => (
                  <tr key={entry.id} className="hover:bg-gray-50 even:bg-gray-50/40 transition-colors">
                    <td className="w-3 px-[10px] py-[10px] border-b border-l border-gray-200 text-left !text-[12px]">
                      {idx + 1}
                    </td>

                    {/* English word */}
                    <td className="w-3 px-[10px] py-[10px] border-b border-l border-gray-200 text-left !text-[12px]">
                      {entry.isEditing ? (
                        <input
                          value={entry.mainWord}
                          onChange={(e) => handleEditMainWord(entry.id, e.target.value)}
                          onBlur={() => confirmEditWord(entry.id)}
                          className={`border rounded px-2 py-1 w-full ${error ? 'border-red-500' : 'border-gray-300'}`}
                        />
                      ) : (
                        <span>{entry.mainWord}</span>
                      )}
                    </td>

                    {/* Translations */}
                    {languages
                      .filter((l) => l.code !== 'en')
                      .map((lang) => {
                        const translation = entry.translations[lang.code];
                        return (
                          <td
                            key={lang.code}
                            className="w-3 px-[10px] py-[10px] border-b border-l border-r border-gray-200 text-left !text-[12px]"
                          >
                            {translation ? (
                              <div className="flex items-center justify-between gap-1">
                                <span>{translation}</span>
                                <div className="flex gap-1">
                                  {/* Edit translation */}
                                  <button
                                    className="text-blue-600 hover:text-blue-800"
                                    onClick={() => {
                                      setModalData({ wordId: entry.id, langCode: lang.code });
                                      setModalValue(translation);
                                    }}
                                  >
                                    <Pencil size={16} />
                                  </button>
                                  {/* Delete translation */}
                                  <button
                                    className="text-red-600 hover:text-red-800"
                                    onClick={() => handleTranslationChange(entry.id, lang.code, '')}
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                className="text-green-600 hover:text-green-800"
                                onClick={() => {
                                  setModalData({ wordId: entry.id, langCode: lang.code });
                                  setModalValue('');
                                }}
                              >
                                <Plus size={16} color="var(--mainBg-color)" />
                              </button>
                            )}
                          </td>
                        );
                      })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CommonScrollbars>
      </div>

      {/* Submit */}
      {entries.length > 0 && !allOtherEmpty && (
        <button
          disabled={loading}
          onClick={handleSubmit}
          className="float-left !w-auto mt-4 bg-[var(--mainBg-color)] !text-[14px] text-white px-4 py-2 rounded hover:bg-blue-600 transition cursor-pointer capitalize"
        >
          {loading ? 'Please Wait...' : 'Submit'}
        </button>
      )}

      {/* Modal */}
      {modalData && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50">
          <div className="bg-white p-6 rounded-md w-96">
            <h3 className="text-lg font-bold mb-4">Add / Edit Translation</h3>
            <p className="mb-2">
              English: <strong>{entries.find((e) => e.id === modalData.wordId)?.mainWord}</strong>
            </p>
            <div className="mb-4 float-left w-full">
              <input
                type="text"
                placeholder="Enter Translation"
                value={modalValue}
                onChange={(e) => {
                  setModalValue(e.target.value);
                  setModalError('');
                }}
                className={`border h-[38px] text-[13px] rounded w-full p-3 outline-none border-gray-300 focus:ring focus:ring-blue-300 border-gray-300 ${modalError ? 'border-red-500' : 'border-gray-300'}`}
              />
              {modalError && <p className="text-red-500 text-sm">{modalError}</p>}
            </div>
            <div className="float-left w-full flex justify-end gap-2">
              <button
                onClick={() => {
                  setModalData(null);
                  setModalValue('');
                  setModalError('');
                }}
                className="px-4 py-2 text-sm rounded border border-gray-300 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!modalValue.trim()) {
                    setModalError('Translation cannot be empty');
                    return; // do not close modal
                  }
                  if (modalData) handleTranslationChange(modalData.wordId, modalData.langCode, modalValue.trim());
                  setModalData(null);
                  setModalValue('');
                  setModalError('');
                }}
                className="px-4 py-2 text-sm rounded bg-[var(--mainBg-color)] text-white hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageTable;
