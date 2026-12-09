import Corsorfy from "../compenents/Corsorfy";
import HomeBtn from "/src/app/compenents/HomeBtn";
import ArVrButtons from "../compenents/ArVrButtons";
export default function SubPagesLayout({ children }) {
    return (
    <main className="flex min-h-screen flex-col items-center justify-center py-20">

    {children}<HomeBtn></HomeBtn>
    <ArVrButtons></ArVrButtons>
    <Corsorfy></Corsorfy>
    </main>
    )
}