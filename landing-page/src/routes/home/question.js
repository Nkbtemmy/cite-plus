

import style from './style.module.scss'

const QuestionAndAns = () => {
    return (
        <section class={style.questionSection}>
            <div class={style.questionContainer}>

                <div>
                    <h2>Popular Q&A</h2>
                </div>
                <div class={style.questions}>
                    <div class={style.questionCard}>
                        <div class={style.tab}>
                            <input type="checkbox" id="chck1" />
                            <label class={style.tabLabel} for="chck1">Questions 1</label>
                            <div class={style.tabContent}>
                                Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ipsum, reiciendis!
                            </div>
                        </div>
                    </div>
                    <div class={style.questionCard}>
                        <div class={style.tab}>
                            <input type="checkbox" id="chck2" />
                            <label class={style.tabLabel} for="chck2">Question 2</label>
                            <div class={style.tabContent}>
                                Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ipsum, reiciendis!
                            </div>
                        </div>
                    </div>
                    <div class={style.questionCard}>
                        <div class={style.tab}>
                            <input type="checkbox" id="chck3" />
                            <label class={style.tabLabel} for="chck3">Question 3</label>
                            <div class={style.tabContent}>
                                Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ipsum, reiciendis!
                            </div>
                        </div>
                    </div>
                    <div class={style.questionCard}>
                        <div class={style.tab}>
                            <input type="checkbox" id="chck4" />
                            <label class={style.tabLabel} for="chck4">Question 4</label>
                            <div class={style.tabContent}>
                                Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ipsum, reiciendis!
                            </div>
                        </div>
                    </div>
                    <div class={style.questionCard}>
                        <div class={style.tab}>
                            <input type="checkbox" id="chck5" />
                            <label class={style.tabLabel} for="chck5">Question 5</label>
                            <div class={style.tabContent}>
                                Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ipsum, reiciendis!
                            </div>
                        </div>
                    </div>
                    <div class={style.questionCard}>
                        <div class={style.tab}>
                            <input type="checkbox" id="chck6" />
                            <label class={style.tabLabel} for="chck6">Question 6</label>
                            <div class={style.tabContent}>
                                Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ipsum, reiciendis!
                            </div>
                        </div>
                    </div>

                </div>



            </div>
        </section>
    )
}

export default QuestionAndAns;