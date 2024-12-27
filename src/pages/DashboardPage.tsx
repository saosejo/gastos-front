import { DashboardView } from '../components/dashboard/DashboardView';
import { useExpenseLists } from '../hooks/useExpenseLists';

export function DashboardPage() {
  const {
    lists,
    createList,
    deleteList,
    addExpense,
    shareList,
    setSelectedListId
  } = useExpenseLists();

  return (
    <DashboardView
      lists={lists}
      onCreateList={createList}
      onSelectList={setSelectedListId}
      onShareList={shareList}
      onDeleteList={deleteList}
      onAddExpense={addExpense}
    />
  );
}