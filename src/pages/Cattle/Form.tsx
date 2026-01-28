import React, { useEffect, useState } from 'react';
import ReusableForm, { type Field } from '../../Components/ReusableForm';
import { ApiUrls } from './utils/apis';
import { PrivateRoutesLinks } from '../../utils/static';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAppSelector } from '../../redux/appSelector';
import type { CattleListResponse, ListTypes } from './utils/types';
import { removeFields } from '../../utils/removeFields';
import CommonScrollbars from '../../Components/CommonScrollbars';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { LogoutUser } from '../../Components/LogoutUser';
import { useDispatch } from 'react-redux';
import type { FarmsListResponse } from '../Farm/utils/types';
import type { SelectOptionType } from '../Product/utils/types';

export const CattleForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState<boolean>(false);
  const params = useParams<{ id: string }>();
  const { cattle, accessToken } = useAppSelector();
  const cattleData = cattle?.list?.find((item: ListTypes) => item._id === params.id);
  const [farmsOptions, setFarmsOptions] = useState<SelectOptionType[]>([]);

  useEffect(() => {
    CommonApiRequest<FarmsListResponse>(
      'GET',
      ApiUrls.FARM,
      {
        page: 1,
        limit: 5000,
        search: '',
        isActive: true,
      },
      setLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        setFarmsOptions(
          res.data.farms?.map((elm) => ({
            ...elm,
            label: elm?.farmName,
            value: elm?._id,
          })) ?? []
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        setFarmsOptions([]);
      }
    });
  }, [accessToken, dispatch, navigate]);

  const fields: Field[] = [
    { name: 'profilePic', label: 'Product Image', type: 'image', required: false, isRightColumn: true },
    { name: 'cattleType', label: 'Cattle Type', type: 'text', required: true },
    { name: 'govtId', label: 'Government ID', type: 'text', required: true },
    { name: 'cattleName', label: 'Cattle Name', type: 'text', required: true },
    { name: 'year', label: 'Year', type: 'number', required: true },
    { name: 'month', label: 'Month', type: 'number', required: true },
    { name: 'cattleBreed', label: 'Cattle Breed', type: 'text', required: true },
    { name: 'weight', label: 'Weight', type: 'number', required: true },
    { name: 'lactation', label: 'Lactation', type: 'number', required: true },
    { name: 'farmID', label: 'Farm', type: 'select', options: farmsOptions, required: true },
    { name: 'isActive', label: 'Is Active', type: 'toggle', required: false },
    { name: 'deviceId', label: 'Device ID', type: 'text', required: false },
    { name: 'morningMilk', label: 'Morning Milk', type: 'number', required: true },
    { name: 'eveningMilk', label: 'Evening Milk', type: 'number', required: true },
    { name: 'morningTime', label: 'Morning Time', type: 'time', required: true },
    { name: 'eveningTime', label: 'Evening Time', type: 'time', required: true },
    { name: 'recordDate', label: 'Record Date', type: 'date', required: true },
    { name: 'lang', label: 'Language', type: 'text', required: false },
  ];

  const handleSubmit = (data: Record<string, unknown>) => {
    const { profilePic } = data as { profilePic: { _id: string; fileUrl: string; originalName: string } };

    if (profilePic) {
      data.imageId = profilePic?._id;
      data.imageUrl = profilePic?.fileUrl;
      data.imageTitle = profilePic?.originalName;
    }

    const filteredData = removeFields(
      {
        ...data,
        year: Number(data.year),
        month: Number(data.month),
        weight: Number(data.weight),
        lactation: Number(data.lactation),
        morningMilk: Number(data.morningMilk),
        eveningMilk: Number(data.eveningMilk),
      },
      ['createdAt', 'updatedAt', 'deletedAt', '_id', 'profilePic', 'discount']
    );

    CommonApiRequest<CattleListResponse>(
      params.id ? 'PUT' : 'POST',
      params.id ? `${ApiUrls.ADD_CATTLE}/${params.id}` : ApiUrls.UPDATE_CATTLE,
      filteredData,
      setLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        navigate(PrivateRoutesLinks.CATTLE);
        toast.success(res.message);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        toast.error(res.message);
        setLoading(false);
      }
    });
  };

  return (
    <div className="float-left w-full h-full bg-white p-[12px] rounded-[8px] ml-[10px] shadow-[0_0_30px_0_rgba(0,0,0,0.05)]">
      <CommonScrollbars
        style={{
          height: 57,
        }}
      >
        <ReusableForm
          fields={fields}
          onSubmit={handleSubmit}
          buttonText="Cattle"
          ApiLoading={loading}
          isAllowBackButton
          EditData={cattleData}
          columnsAllow={true}
          leftsideColumnSettings={true}
        />
      </CommonScrollbars>
    </div>
  );
};

export default CattleForm;
