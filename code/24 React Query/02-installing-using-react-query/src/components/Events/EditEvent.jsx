import { Link, useNavigate,useParams } from 'react-router-dom';
import { useQuery,useMutation } from '@tanstack/react-query';
import Modal from '../UI/Modal.jsx';
import EventForm from './EventForm.jsx';
import { fetchEvent } from '../../util/http.js';
import { updateEvent } from '../../util/http.js';
import LoadingIndicator from '../UI/LoadingIndicator.jsx';
import ErrorBlock from '../UI/ErrorBlock.jsx';
import { queryClient } from '../../util/http.js';
export default function EditEvent() 
{
  const params=useParams();
  const id=params.id; 
  const navigate = useNavigate();
const {data,isPending,isError,error}=useQuery({
  queryKey:['event',{id:id}],
  queryFn:({signal})=>fetchEvent({id,signal}),

});
const {mutate}=useMutation({
  mutationFn:updateEvent,
  onMutate:async (data)=>{
    const newEvent=data.event;
      await queryClient.cancelQueries( {queryKey:['event',{id:id}]});
    const previousQueryData=queryClient.getQueryData(['event',{id:id}]);
    queryClient.setQueryData(['event',{id:id}],newEvent);
    return {previousQueryData};
  },
  onError:(error,data,context)=>{
    queryClient.setQueryData(['event',{id:id}],context.previousQueryData);
  },
  onSettled:()=>{
    queryClient.invalidateQueries(['event',{id:id}]);
  },
})
  function handleSubmit(formData) {
    mutate({id:id,event:formData});
    navigate('../');
  }

  function handleClose() {

    navigate('../');
  }

  let content;

  if (isPending) {
    content = (
      <div className="center">
        <LoadingIndicator />
      </div>
    );
  }

  if (isError) {
    content = (
      <>
        <ErrorBlock
          title="Failed to load event"
          message={
            error.info?.message ||
            'Failed to load event. Please check your inputs and try again later.'
          }
        />
        <div className="form-actions">
          <Link to="../" className="button">
            Okay
          </Link>
        </div>
      </>
    );
  }

  if (data) {
    content = (
      <EventForm inputData={data} onSubmit={handleSubmit}>
        <Link to="../" className="button-text">
          Cancel
        </Link>
        <button type="submit" className="button">
          Update
        </button>
      </EventForm>
    );
  }

  return <Modal onClose={handleClose}>{content}</Modal>;
}
